import React, { useState } from "react";
import { Mail, Phone, MapPin, Loader2 } from "lucide-react";
import ApiClient from "@/lib/apiClient";
import { toast } from "sonner";

export function Contact() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      await ApiClient.createContact(formData);
      toast.success(
        "Message sent successfully! We will get back to you shortly.",
      );
      setSent(true);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });

      setTimeout(() => setSent(false), 5000);
    } catch (error: any) {
      toast.error(error.message || "Failed to send message. Please try again.");
      console.error("Failed to send contact form:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-16 bg-slate-50 flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row border border-slate-100">
        {/* Contact Info (Dark Sidebar) */}
        <div className="bg-makueni-blue text-white p-12 md:w-2/5 flex flex-col relative overflow-hidden">
          {/* Decorative Background Elements */}
          {/*<div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-primary/10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-blue-500/10 blur-2xl"></div>
          */}
          <div className="relative z-10">
            <h2 className="text-4xl font-extrabold tracking-tight mb-4 text-white">
              Get in Touch
            </h2>
            <p className="text-slate-300 mb-12 text-lg leading-relaxed opacity-90">
              We'd love to hear from you. Please fill out the form or use the
              contact information below to reach out to the Sand Authority.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <MapPin className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Address</h3>
                  <p className="text-slate-300 mt-1">
                    Wote, Makueni County, Kenya
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <Phone className="text-primary h-6 w-6" />
                </div>
                <a href="tel:+254790998957" className="text-slate-300 mt-1">
                  <div>
                    <h3 className="font-bold text-white text-lg">Phone</h3>
                    +254 708 274061
                  </div>
                </a>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <Mail className="text-primary h-6 w-6" />
                </div>
                <a
                  href="mailto:info@makuenisandauthority.go.ke
"
                  className="text-slate-300 mt-1"
                >
                  <div>
                    <h3 className="font-bold text-white text-lg">Email</h3>
                   info@makuenisandauthority.go.ke

                  </div>{" "}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="p-12 md:w-3/5 bg-white">
          <h3 className="text-2xl font-bold text-slate-800 mb-6">
            Send us a Message
          </h3>

          {sent ? (
            <div className="bg-green-50 text-green-700 p-6 rounded-xl border border-green-200 flex items-center gap-4 animate-in fade-in zoom-in duration-300">
              <div className="bg-green-100 p-2 rounded-full">
                <div className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
                  ✓
                </div>
              </div>
              <div>
                <strong className="block font-bold">Message Sent!</strong>
                <span className="text-sm">
                  Thank you for reaching out. We will get back to you shortly.
                </span>
              </div>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all duration-200"
                    placeholder="John"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all duration-200"
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all duration-200"
                    placeholder="john@gmail.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all duration-200"
                    placeholder="+254790998957"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Subject *
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all duration-200"
                  placeholder="What is your inquiry about?"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Message *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-all duration-200 h-32 resize-none"
                  placeholder="How can we help you today?"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto bg-makueni-blue text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:hover:-translate-y-0 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
