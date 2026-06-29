"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Trash2, Plus, Minus, ShoppingBag, Loader2,
  CreditCard, Banknote, ChevronRight, Package,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface OrderForm {
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  paymentMethod: "cod" | "card";
  cardNumber: string;
  cardExpiry: string;
  cardCVC: string;
  notes: string;
}

const PROVINCES = [
  "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan",
  "Gilgit-Baltistan", "Azad Kashmir", "Islamabad Capital Territory",
];

type DrawerView = "cart" | "checkout" | "success";

// ─── Small helper: labelled input ────────────────────────────────────────────
function Field({
  label, required = false, children,
}: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-gray-400 text-[11px] font-semibold uppercase tracking-wider">
        {label}{required && <span className="text-indigo-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "bg-gray-950 border border-gray-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white text-sm outline-none transition-colors placeholder:text-gray-600 w-full";

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, subtotal, removeFromCart, updateQuantity, clearCart } = useCart();

  const [view, setView] = useState<DrawerView>("cart");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<OrderForm>({
    name: "", email: "", phone: "", whatsapp: "",
    address: "", city: "", province: "", postalCode: "",
    paymentMethod: "cod",
    cardNumber: "", cardExpiry: "", cardCVC: "",
    notes: "",
  });

  const set = (field: keyof OrderForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [field]: e.target.value }));

  // Automatically mirror phone → whatsapp if whatsapp is still empty
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setForm((p) => ({ ...p, phone: val, whatsapp: p.whatsapp === p.phone ? val : p.whatsapp }));
  };

  const shippingFee = subtotal >= 50000 ? 0 : 250;
  const total = subtotal + shippingFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.address || !form.city || !form.province) {
      setError("Please fill in all required fields.");
      return;
    }
    if (form.paymentMethod === "card" && (!form.cardNumber || !form.cardExpiry || !form.cardCVC)) {
      setError("Please fill in all card details.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          whatsapp: form.whatsapp || form.phone,
          address: `${form.address}, ${form.city}, ${form.province}${form.postalCode ? " " + form.postalCode : ""}`,
          city: form.city,
          province: form.province,
          postalCode: form.postalCode,
          paymentMethod: form.paymentMethod,
          notes: form.notes,
          items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
          subtotal,
          shippingFee,
          total,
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

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-gray-950 border-l border-indigo-500/20 z-50 flex flex-col shadow-2xl shadow-indigo-500/10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 flex-shrink-0">
              <div className="flex items-center gap-3">
                {view === "checkout" && (
                  <button
                    onClick={() => setView("cart")}
                    className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <ChevronRight size={18} className="rotate-180" />
                  </button>
                )}
                <h2 className="text-white font-semibold text-lg">
                  {view === "cart" && "Shopping Cart"}
                  {view === "checkout" && "Checkout"}
                  {view === "success" && "Order Placed!"}
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Progress steps */}
            {view !== "success" && (
              <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-800 flex-shrink-0">
                {[{ label: "Cart", step: "cart" }, { label: "Details", step: "checkout" }].map(
                  ({ label, step }, i) => (
                    <React.Fragment key={step}>
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                            view === step
                              ? "bg-indigo-600 text-white"
                              : view === "checkout" && step === "cart"
                              ? "bg-indigo-600/30 text-indigo-400"
                              : "bg-gray-800 text-gray-500"
                          }`}
                        >
                          {i + 1}
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            view === step ? "text-white" : "text-gray-500"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                      {i < 1 && <div className="flex-1 h-px bg-gray-800" />}
                    </React.Fragment>
                  )
                )}
              </div>
            )}

            {/* ── BODY ─────────────────────────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto px-6 py-4">

              {/* ── CART VIEW ── */}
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

              {/* ── CHECKOUT FORM ── */}
              {view === "checkout" && (
                <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-5 pb-2">

                  {/* ── Personal Info ── */}
                  <div>
                    <p className="text-indigo-400 text-[10px] font-semibold uppercase tracking-widest mb-3">
                      Personal Information
                    </p>
                    <div className="flex flex-col gap-3">
                      <Field label="Full Name" required>
                        <input name="name" type="text" placeholder="Muhammad Rehman"
                          value={form.name} onChange={set("name")} className={inputCls} />
                      </Field>
                      <Field label="Email Address" required>
                        <input name="email" type="email" placeholder="you@example.com"
                          value={form.email} onChange={set("email")} className={inputCls} />
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Phone Number" required>
                          <input name="phone" type="tel" placeholder="+92 300 0000000"
                            value={form.phone} onChange={handlePhoneChange} className={inputCls} />
                        </Field>
                        <Field label="WhatsApp Number">
                          <input name="whatsapp" type="tel" placeholder="Same as phone"
                            value={form.whatsapp} onChange={set("whatsapp")} className={inputCls} />
                        </Field>
                      </div>
                    </div>
                  </div>

                  {/* ── Delivery Address ── */}
                  <div>
                    <p className="text-indigo-400 text-[10px] font-semibold uppercase tracking-widest mb-3">
                      Delivery Address
                    </p>
                    <div className="flex flex-col gap-3">
                      <Field label="Street Address" required>
                        <input name="address" type="text" placeholder="House #, Street, Area"
                          value={form.address} onChange={set("address")} className={inputCls} />
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="City" required>
                          <input name="city" type="text" placeholder="Lahore"
                            value={form.city} onChange={set("city")} className={inputCls} />
                        </Field>
                        <Field label="Postal Code">
                          <input name="postalCode" type="text" placeholder="54000"
                            value={form.postalCode} onChange={set("postalCode")} className={inputCls} />
                        </Field>
                      </div>
                      <Field label="Province" required>
                        <select
                          name="province"
                          value={form.province}
                          onChange={set("province")}
                          className={`${inputCls} appearance-none`}
                        >
                          <option value="" disabled>Select province…</option>
                          {PROVINCES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </div>

                  {/* ── Payment Method ── */}
                  <div>
                    <p className="text-indigo-400 text-[10px] font-semibold uppercase tracking-widest mb-3">
                      Payment Method
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: "cod", label: "Cash on Delivery", icon: Banknote },
                        { value: "card", label: "Debit / Credit Card", icon: CreditCard },
                      ].map(({ value, label, icon: Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, paymentMethod: value as "cod" | "card" }))}
                          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${
                            form.paymentMethod === value
                              ? "border-indigo-500 bg-indigo-600/10 text-white"
                              : "border-gray-700 bg-gray-900 text-gray-400 hover:border-gray-600"
                          }`}
                        >
                          <Icon size={20} className={form.paymentMethod === value ? "text-indigo-400" : ""} />
                          <span className="text-xs font-medium leading-tight">{label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Card details — shown only when card is selected */}
                    <AnimatePresence>
                      {form.paymentMethod === "card" && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-3 mt-3 p-4 bg-gray-900 border border-gray-800 rounded-xl">
                            <Field label="Card Number" required>
                              <input
                                name="cardNumber" type="text"
                                placeholder="1234 5678 9012 3456"
                                maxLength={19}
                                value={form.cardNumber}
                                onChange={(e) => {
                                  const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                                  const spaced = v.replace(/(.{4})/g, "$1 ").trim();
                                  setForm((p) => ({ ...p, cardNumber: spaced }));
                                }}
                                className={inputCls}
                              />
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="Expiry (MM/YY)" required>
                                <input
                                  name="cardExpiry" type="text" placeholder="MM/YY"
                                  maxLength={5}
                                  value={form.cardExpiry}
                                  onChange={(e) => {
                                    const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                    const fmt = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v;
                                    setForm((p) => ({ ...p, cardExpiry: fmt }));
                                  }}
                                  className={inputCls}
                                />
                              </Field>
                              <Field label="CVC" required>
                                <input
                                  name="cardCVC" type="text" placeholder="123"
                                  maxLength={3}
                                  value={form.cardCVC}
                                  onChange={(e) =>
                                    setForm((p) => ({ ...p, cardCVC: e.target.value.replace(/\D/g, "").slice(0, 3) }))
                                  }
                                  className={inputCls}
                                />
                              </Field>
                            </div>
                            <p className="text-gray-500 text-[11px]">
                              🔒 Card details are encrypted and never stored.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* ── Special Instructions ── */}
                  <Field label="Order Notes (optional)">
                    <textarea
                      name="notes" rows={3}
                      placeholder="Special delivery instructions, preferred time, etc."
                      value={form.notes} onChange={set("notes")}
                      className={`${inputCls} resize-none`}
                    />
                  </Field>

                  {/* ── Order Summary ── */}
                  <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                    <h3 className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest mb-3">
                      Order Summary
                    </h3>
                    {items.map((i) => (
                      <div key={i.id} className="flex justify-between text-sm text-gray-300 mb-1.5">
                        <span className="truncate mr-2">{i.name} × {i.quantity}</span>
                        <span className="flex-shrink-0">PKR {(i.price * i.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-800 mt-2 pt-2 space-y-1.5">
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>Subtotal</span>
                        <span>PKR {subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-400">
                        <span>Shipping</span>
                        <span className={shippingFee === 0 ? "text-green-400" : ""}>
                          {shippingFee === 0 ? "FREE" : `PKR ${shippingFee.toLocaleString()}`}
                        </span>
                      </div>
                      {shippingFee === 0 && (
                        <p className="text-green-400 text-[11px]">🎉 Free shipping on orders over PKR 50,000</p>
                      )}
                      <div className="flex justify-between text-white font-semibold border-t border-gray-800 pt-2 mt-1">
                        <span>Total</span>
                        <span className="text-indigo-400">PKR {total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <p className="text-red-400 text-sm bg-red-400/10 rounded-lg px-4 py-2">{error}</p>
                  )}
                </form>
              )}

              {/* ── SUCCESS VIEW ── */}
              {view === "success" && (
                <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-4">
                  <div className="w-20 h-20 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center">
                    <Package size={36} className="text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-2xl mb-2">Order Confirmed!</h3>
                    <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
                      Thank you for your order. A confirmation has been sent to your email.
                      We'll contact you on WhatsApp to confirm delivery.
                    </p>
                  </div>
                  <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 w-full text-left text-sm">
                    <p className="text-gray-400">
                      Estimated delivery: <span className="text-white font-medium">2–4 business days</span>
                    </p>
                    <p className="text-gray-400 mt-1">
                      Payment: <span className="text-white font-medium capitalize">{form.paymentMethod === "cod" ? "Cash on Delivery" : "Card"}</span>
                    </p>
                  </div>
                  <button
                    onClick={handleClose}
                    className="mt-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}
            </div>

            {/* ── FOOTER ACTIONS ── */}
            {view !== "success" && (
              <div className="px-6 py-4 border-t border-gray-800 flex-shrink-0">
                {view === "cart" && items.length > 0 && (
                  <>
                    <div className="flex justify-between text-gray-300 text-sm mb-3">
                      <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                      <span className="text-indigo-400 font-semibold">PKR {subtotal.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => setView("checkout")}
                      className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      Proceed to Checkout <ChevronRight size={18} />
                    </button>
                  </>
                )}
                {view === "checkout" && (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {loading ? "Placing Order…" : `Place Order — PKR ${total.toLocaleString()}`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
