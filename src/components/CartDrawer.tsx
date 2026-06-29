"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OrderForm {
  name: string;
  email: string;
  address: string;
}

type DrawerView = "cart" | "checkout" | "success";

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, subtotal, removeFromCart, updateQuantity, clearCart } = useCart();
  const [view, setView] = useState<DrawerView>("cart");
  const [form, setForm] = useState<OrderForm>({ name: "", email: "", address: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.address) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            id: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
          })),
          total: subtotal,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Order failed. Please try again.");
      }
      clearCart();
      setView("success");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setView("cart");
      setForm({ name: "", email: "", address: "" });
      setError("");
    }, 350);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={handleClose}
          />

          {/* Drawer panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-gray-950 border-l border-indigo-500/20 z-50 flex flex-col shadow-2xl shadow-indigo-500/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold text-lg">
                {view === "cart" && "Shopping Cart"}
                {view === "checkout" && "Checkout"}
                {view === "success" && "Order Placed!"}
              </h2>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {view === "cart" && (
                <>
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-500">
                      <ShoppingBag size={48} strokeWidth={1.2} />
                      <p className="text-sm">Your cart is empty</p>
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-4">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="flex gap-4 items-start bg-gray-900 rounded-xl p-4 border border-gray-800"
                        >
                          {/* Colour swatch as thumbnail */}
                          <div
                            className="w-14 h-14 rounded-lg flex-shrink-0"
                            style={{ backgroundColor: item.image }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">{item.name}</p>
                            <p className="text-indigo-400 text-sm font-semibold mt-0.5">
                              PKR {(item.price * item.quantity).toLocaleString()}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-6 h-6 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-300 transition-colors"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="text-white text-sm w-6 text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-6 h-6 rounded bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-300 transition-colors"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1.5 text-gray-600 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {view === "checkout" && (
                <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-4">
                  {[
                    { name: "name", label: "Full Name", type: "text", placeholder: "Muhammad Rehman" },
                    { name: "email", label: "Email Address", type: "email", placeholder: "you@example.com" },
                  ].map((field) => (
                    <div key={field.name} className="flex flex-col gap-1.5">
                      <label className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                        {field.label}
                      </label>
                      <input
                        name={field.name}
                        type={field.type}
                        placeholder={field.placeholder}
                        value={form[field.name as keyof OrderForm]}
                        onChange={handleFormChange}
                        className="bg-gray-900 border border-gray-700 focus:border-indigo-500 rounded-lg px-4 py-2.5 text-white text-sm outline-none transition-colors placeholder:text-gray-600"
                      />
                    </div>
                  ))}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                      Delivery Address
                    </label>
                    <textarea
                      name="address"
                      rows={3}
                      placeholder="Street, City, Province"
                      value={form.address}
                      onChange={handleFormChange}
                      className="bg-gray-900 border border-gray-700 focus:border-indigo-500 rounded-lg px-4 py-2.5 text-white text-sm outline-none transition-colors placeholder:text-gray-600 resize-none"
                    />
                  </div>

                  {/* Order summary */}
                  <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                    <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">
                      Order Summary
                    </h3>
                    {items.map((i) => (
                      <div key={i.id} className="flex justify-between text-sm text-gray-300 mb-1.5">
                        <span>
                          {i.name} × {i.quantity}
                        </span>
                        <span>PKR {(i.price * i.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-700 mt-3 pt-3 flex justify-between text-white font-semibold">
                      <span>Total</span>
                      <span className="text-indigo-400">PKR {subtotal.toLocaleString()}</span>
                    </div>
                  </div>

                  {error && (
                    <p className="text-red-400 text-sm bg-red-400/10 rounded-lg px-4 py-2">{error}</p>
                  )}
                </form>
              )}

              {view === "success" && (
                <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                    <ShoppingBag size={30} className="text-indigo-400" />
                  </div>
                  <h3 className="text-white font-bold text-xl">Thank you!</h3>
                  <p className="text-gray-400 text-sm max-w-xs">
                    Your order has been placed. A confirmation email has been sent to the provided address.
                  </p>
                  <button
                    onClick={handleClose}
                    className="mt-4 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}
            </div>

            {/* Footer actions */}
            {view !== "success" && (
              <div className="px-6 py-4 border-t border-gray-800 flex flex-col gap-3">
                {view === "cart" && items.length > 0 && (
                  <>
                    <div className="flex justify-between text-gray-300 text-sm">
                      <span>Subtotal</span>
                      <span className="text-indigo-400 font-semibold">
                        PKR {subtotal.toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => setView("checkout")}
                      className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
                    >
                      Proceed to Checkout
                    </button>
                  </>
                )}
                {view === "checkout" && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => setView("cart")}
                      className="flex-1 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-sm font-semibold transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="checkout-form"
                      disabled={loading}
                      className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 size={16} className="animate-spin" />}
                      {loading ? "Placing…" : "Place Order"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
