import { useState, useEffect } from "react";
import { API_ENDPOINTS } from "../config/api";

export default function SiteVisitModal({ isOpen, onClose }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [property, setProperty] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  // Lock body scroll when modal is open & reset status when reopened
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setStatus({ type: "", text: "" });
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!name.trim() || !phone.trim()) {
      setStatus({
        type: "error",
        text: "Please provide your name and phone number.",
      });
      return;
    }

    setLoading(true);
    setStatus({ type: "", text: "" });

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || "not-provided@sitevisit.oshnblr.com",
      property: property.trim() || "Site Visit Request",
      message: `Site Visit Booking Request | Property: ${
        property.trim() || "General Inquiry"
      } | Preferred Date: ${date || "Earliest available"}`,
    };

    try {
      const response = await fetch(API_ENDPOINTS.CONTACT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus({
          type: "success",
          text: "✅ Free Site Visit Booked Successfully! Our team will contact you shortly.",
        });
        setName("");
        setPhone("");
        setEmail("");
        setProperty("");
        setDate("");

        setTimeout(() => {
          onClose();
        }, 1800);
      } else {
        setStatus({
          type: "error",
          text: data.message || "Failed to book site visit. Please try again.",
        });
      }
    } catch (error) {
      console.error("Site visit booking error:", error);
      setStatus({
        type: "error",
        text: "Unable to reach server right now. Please try again in a moment.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 p-5 sm:p-8 rounded-2xl w-full max-w-md my-auto max-h-[92vh] overflow-y-auto shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5 sm:mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-yellow-400">
              Book Site Visit
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Free personalized pick-up & site walkthrough
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl p-1 rounded-lg transition"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {status.text && (
          <div
            className={`p-3.5 rounded-xl mb-4 text-xs sm:text-sm text-center font-medium ${
              status.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/10 border border-rose-500/30 text-rose-400"
            }`}
          >
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm sm:text-base outline-none focus:border-yellow-400 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              placeholder="e.g. +91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              disabled={loading}
              className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm sm:text-base outline-none focus:border-yellow-400 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. rahul@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm sm:text-base outline-none focus:border-yellow-400 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Property / Location of Interest
            </label>
            <input
              type="text"
              placeholder="e.g. Prestige Lakeside Habitat"
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              disabled={loading}
              className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm sm:text-base outline-none focus:border-yellow-400 transition disabled:opacity-60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Preferred Date for Visit
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={loading}
              className="w-full p-3 sm:p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm sm:text-base outline-none focus:border-yellow-400 transition disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-400 hover:bg-yellow-300 text-black py-3.5 rounded-xl font-bold text-sm sm:text-base transition transform active:scale-95 shadow-lg mt-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Booking Site Visit..." : "Book Free Site Visit"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full border border-slate-700 hover:bg-slate-800 py-3 rounded-xl text-gray-300 text-sm transition disabled:opacity-60"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}
