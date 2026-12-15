"use client";

import { useState, useSyncExternalStore } from "react";
import { MapPin, Phone, Mail, Send, Clock } from "lucide-react";

const projectTypes = [
  "2D & 3D Architectural Design",
  "Land Acquisition & Sales",
  "Topographic / Boundary Survey",
  "Construction & Project Management",
  "Legal & Permit Consultancy",
];

const emptySubscribe = () => () => {};

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: projectTypes[0],
    message: "",
  });

  const thankYouUrl = useSyncExternalStore(
    emptySubscribe,
    () => `${window.location.origin}/thank-you`,
    () => "/thank-you"
  );

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div>
      {/* Header */}
      <section className="relative pt-36 pb-20 bg-[#0e1310] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(100deg, rgba(10,15,12,0.9) 0%, rgba(14,19,16,0.7) 100%), url(/hallbg.jpg)",
          }}
        />
        <div className="absolute inset-0 blueprint-grid-dark opacity-45 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <p className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-3">
            CONTACT &amp; CONSULTATION
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Get in Touch with Us
          </h1>
          <p className="mt-4 max-w-2xl text-white/75 text-base sm:text-lg">
            Discuss your architectural plans, land surveying needs, or diaspora
            development project with our team in Hohoe, Ghana.
          </p>
        </div>
      </section>

      {/* Contact Grid */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Studio Info Card */}
          <div className="lg:col-span-5 bg-[#0e1310] text-white rounded-3xl p-8 sm:p-10 space-y-8 border border-white/10">
            <div>
              <p className="text-xs font-mono-cad uppercase tracking-widest text-[#6ee77a] mb-2">
                Hohoe Studio
              </p>
              <h2 className="font-display text-2xl font-bold">
                Geoplanarcs Headquarters
              </h2>
              <p className="text-sm text-white/70 mt-2 leading-relaxed">
                We collaborate seamlessly with clients in Ghana and abroad,
                providing digital 2D CAD sets, 3D walkthroughs, and regular site
                reports.
              </p>
            </div>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#6ee77a]" />
                </div>
                <div>
                  <p className="text-xs text-white/55 uppercase font-mono-cad">
                    Office Location
                  </p>
                  <p className="font-medium mt-0.5">
                    Hohoe, Volta Region, Ghana
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-[#6ee77a]" />
                </div>
                <div>
                  <p className="text-xs text-white/55 uppercase font-mono-cad">
                    Phone / WhatsApp
                  </p>
                  <a
                    href="tel:+233244025454"
                    className="font-medium mt-0.5 hover:text-[#6ee77a] transition-colors block"
                  >
                    +233 24 4025 454
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-[#6ee77a]" />
                </div>
                <div>
                  <p className="text-xs text-white/55 uppercase font-mono-cad">
                    Email
                  </p>
                  <a
                    href="mailto:geoplanarcs@gmail.org"
                    className="font-medium mt-0.5 hover:text-[#6ee77a] transition-colors block"
                  >
                    geoplanarcs@gmail.org
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#6ee77a]" />
                </div>
                <div>
                  <p className="text-xs text-white/55 uppercase font-mono-cad">
                    Consultation Hours
                  </p>
                  <p className="font-medium mt-0.5">
                    Mon – Sat · 8:00 AM – 5:30 PM GMT
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-[#e2e5df] shadow-xs">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111814] mb-2">
              Send Us a Project Brief
            </h2>
            <p className="text-sm text-[#4b5750] mb-8">
              Tell us about your plot, architectural goals, or timeline and our
              team will respond promptly.
            </p>

            <form
              action="https://formsubmit.co/23c9d27867bfd351cd78f0d2bcdca09f"
              method="POST"
              className="space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Kwame Mensah"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-2"
                  >
                    Your Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="kwame@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="projectType"
                  className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-2"
                >
                  Service Needed
                </label>
                <select
                  id="projectType"
                  name="projectType"
                  value={formData.projectType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm"
                >
                  {projectTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-xs font-mono-cad uppercase tracking-wider text-[#4b5750] mb-2"
                >
                  Project Details
                </label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Describe your plot location, desired bedrooms/floors, or surveying requirements..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-[#d5dad2] bg-[#f7f6f2]/60 focus:bg-white focus:border-[#1f7a44] focus:outline-none text-sm resize-y"
                />
              </div>

              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_next" value={thankYouUrl} />

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#1f7a44] hover:bg-[#175e34] text-white font-semibold text-sm transition-all shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

