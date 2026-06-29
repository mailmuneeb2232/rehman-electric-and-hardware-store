"use client";

import React, { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, Phone, MapPin, Send, Loader2, CheckCircle } from "lucide-react";

interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const contactInfo = [
  { icon: Phone, label: "Phone", value: "+92 300 1234567" },
  { icon: Mail, label: "Email", value: "info@rehmanelectric.pk" },
  { icon: MapPin, label: "Address", value: "Anarkali Bazaar, Lahore, Punjab, Pakistan" },
];

function RevealBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 35 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setError("Please fill in all required fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error ?? "Something went wrong. Please try again.");
      }
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 pt-20 pb-16">
      {/* Hero */}
      <section className="py-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/15 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-xl mx-auto px-4">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="inline-block text-indigo-400 text-xs font-semibold tracking-[0.2em] uppercase mb-4 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full"
          >
            Get In Touch
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl font-extrabold text-white mb-4"
          >
            Contact <span className="text-indigo-400">Us</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 leading-relaxed"
          >
            Have a question, bulk order inquiry, or just want to say hello? We typically respond
            within one business hour.
          </motion.p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact info + map placeholder */}
          <div className="flex flex-col gap-8">
            <RevealBlock>
              <div className="flex flex-col gap-5">
                {contactInfo.map(({ icon: Icon, label, value }, i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i + 0.3 }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                      <Icon size={18} className="text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider font-medium">{label}</p>
                      <p className="text-white text-sm mt-0.5">{value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </RevealBlock>

            {/* Map placeholder */}
            <RevealBlock delay={0.2}>
              <div className="rounded-2xl overflow-hidden border border-indigo-500/20 h-64 relative bg-gray-900 flex items-center justify-center">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `repeating-linear-gradient(
                      0deg,
                      transparent,
                      transparent 40px,
                      #6366f120 40px,
                      #6366f120 41px
                    ),
                    repeating-linear-gradient(
                      90deg,
                      transparent,
                      transparent 40px,
                      #6366f120 40px,
                      #6366f120 41px
                    )`,
                  }}
                />
                <div className="relative text-center">
                  <MapPin size={36} className="text-indigo-400 mx-auto mb-3" />
                  <p className="text-white font-semibold text-sm">Anarkali Bazaar</p>
                  <p className="text-gray-400 text-xs">Lahore, Punjab, Pakistan</p>
                </div>
              </div>
            </RevealBlock>
          </div>

          {/* Contact form */}
          <RevealBlock delay={0.15}>
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center h-full text-center gap-5 py-12"
                >
                  <CheckCircle size={48} className="text-indigo-400" />
                  <h3 className="text-white font-bold text-xl">Message Sent!</h3>
                  <p className="text-gray-400 text-sm max-w-xs">
                    Thanks for reaching out. We'll get back to you shortly.
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                    className="mt-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    Send Another
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <h2 className="text-white font-bold text-xl mb-1">Send a Message</h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { name: "name", label: "Full Name *", type: "text", placeholder: "Muhammad Rehman" },
                      { name: "email", label: "Email *", type: "email", placeholder: "you@example.com" },
                    ].map((field) => (
                      <div key={field.name} className="flex flex-col gap-1.5">
                        <label className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                          {field.label}
                        </label>
                        <input
                          name={field.name}
                          type={field.type}
                          placeholder={field.placeholder}
                          value={form[field.name as keyof ContactForm]}
                          onChange={handleChange}
                          className="bg-gray-950 border border-gray-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white text-sm outline-none transition-colors placeholder:text-gray-600"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                      Subject
                    </label>
                    <input
                      name="subject"
                      type="text"
                      placeholder="Product inquiry / Order support"
                      value={form.subject}
                      onChange={handleChange}
                      className="bg-gray-950 border border-gray-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white text-sm outline-none transition-colors placeholder:text-gray-600"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                      Message *
                    </label>
                    <textarea
                      name="message"
                      rows={5}
                      placeholder="Tell us how we can help…"
                      value={form.message}
                      onChange={handleChange}
                      className="bg-gray-950 border border-gray-700 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white text-sm outline-none transition-colors placeholder:text-gray-600 resize-none"
                    />
                  </div>

                  {error && (
                    <p className="text-red-400 text-sm bg-red-400/10 rounded-lg px-4 py-2">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors disabled:opacity-60"
                  >
                    {loading ? (
                      <><Loader2 size={16} className="animate-spin" /> Sending…</>
                    ) : (
                      <><Send size={16} /> Send Message</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </RevealBlock>
        </div>
      </div>
    </div>
  );
}
