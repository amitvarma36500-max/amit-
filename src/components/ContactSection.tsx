import { AlertCircle, ArrowUpRight, CheckCircle2, Instagram, Linkedin, Loader2, Send } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { DEVELOPER_PROFILE } from '../data/portfolioData';

interface FormState {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  website: string; // hidden honeypot
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

export function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setStatusMessage(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors);
        }
        setStatusMessage({
          type: 'error',
          text: data.error || 'Could not send your message. Please check your details.',
        });
        return;
      }

      setStatusMessage({
        type: 'success',
        text: data.message || 'Your message has been delivered successfully.',
      });
      setForm(INITIAL_FORM);
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while sending your message. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-24 relative scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-sky-300">Get In Touch</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
            Let&apos;s Build Something Remarkable
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Have a web application, software project, or engineering role in mind? Send a message directly or connect on LinkedIn and Instagram.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Direct Contact & Social Media */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6 glass-surface rounded-2xl p-6 sm:p-8">
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-slate-50">
                Connect with {DEVELOPER_PROFILE.name}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Open to collaborating on full-stack web products, interactive 3D interfaces, and backend software engineering initiatives.
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-400">Social Profiles</p>

              <a
                href={DEVELOPER_PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-[#070C1D] hover:border-sky-400/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-300">
                    <Linkedin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">LinkedIn</p>
                    <p className="text-xs text-slate-400">Professional network &amp; experience</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-sky-300 transition-colors" />
              </a>

              <a
                href={DEVELOPER_PROFILE.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-[#070C1D] hover:border-violet-400/50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-violet-500/10 border border-violet-400/20 flex items-center justify-center text-violet-300">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">Instagram</p>
                    <p className="text-xs text-slate-400">@programmer_web_devloper</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-violet-300 transition-colors" />
              </a>
            </div>

            <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-400">
              <span>{DEVELOPER_PROFILE.availability}</span>
            </div>
          </div>

          {/* Right: Backend-Connected Contact Form */}
          <div className="lg:col-span-7 glass-surface rounded-2xl p-6 sm:p-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="fullName" className="block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-[#060A18] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                  {fieldErrors.fullName && (
                    <p className="text-xs text-rose-400">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-xs font-medium text-slate-300">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-[#060A18] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-rose-400">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="subject" className="block text-xs font-medium text-slate-300">
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Project inquiry, collaboration, or role"
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-[#060A18] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors"
                />
                {fieldErrors.subject && (
                  <p className="text-xs text-rose-400">{fieldErrors.subject}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="message" className="block text-xs font-medium text-slate-300">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell me about your project goals, timeline, or how we can work together..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-800 bg-[#060A18] text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition-colors resize-y"
                />
                {fieldErrors.message && (
                  <p className="text-xs text-rose-400">{fieldErrors.message}</p>
                )}
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${
                    statusMessage.type === 'success'
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  }`}
                >
                  {statusMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
