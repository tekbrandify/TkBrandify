import React, { useRef, useState } from 'react';
import { SERVICE_PILLARS } from '../data/tekbrandifyData';
import {
  InquiryFieldKey,
  buildWhatsAppUrl,
  encodeNetlifyFormPayload,
  formatLagosDateTime,
  generateInquiryRef,
  validateInquiryPayload,
} from '../utils/copySplitter';
import TekBrandifyLogo from './TekBrandifyLogo';
import AnimatedButton from './AnimatedButton';
import { useGetInTouchModal } from './GetInTouchModal';
import LegalModal, { LegalDocType } from './LegalModal';

const SOCIAL_LINKS = [
  { name: 'Facebook', icon: '/media/facebook.28b69odb44qoi.svg', href: 'https://wa.me/2348067820332' },
  { name: 'Instagram', icon: '/media/instagram.44_o2mpfxt9wp.svg', href: 'https://wa.me/2348067820332' },
  { name: 'LinkedIn', icon: '/media/linkedIn.3zxx2oqth41cz.svg', href: 'https://wa.me/2348067820332' },
  { name: 'Twitter', icon: '/media/twitter.0pg43yq6t12uk.svg', href: 'https://wa.me/2348067820332' },
];

export default function FooterSection() {
  const { openModal } = useGetInTouchModal();
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Brand Identity',
    'Web Development',
  ]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<InquiryFieldKey, string>>>({});
  const [referenceId, setReferenceId] = useState('');
  const [lagosTimestamp, setLagosTimestamp] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const toggleService = (title: string) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
    setFieldErrors((prev) => ({ ...prev, services: undefined }));
  };

  const clearFieldError = (field: InquiryFieldKey) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (errorMsg) {
      setErrorMsg('');
    }
  };

  const focusInvalidField = (field?: InquiryFieldKey) => {
    const refMap: Partial<
      Record<InquiryFieldKey, React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>>
    > = {
      name: nameInputRef,
      email: emailInputRef,
      phone: phoneInputRef,
      message: messageInputRef,
    };
    const target = field ? refMap[field]?.current : null;
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const whatsappUrl = buildWhatsAppUrl({
    name,
    email,
    services: selectedServices,
    message,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateInquiryPayload({
      name,
      email,
      phone,
      services: selectedServices,
      message,
    });
    if (!check.valid) {
      setErrorMsg(check.error || 'Please complete your name, valid email, and project brief.');
      setFieldErrors(check.fieldErrors || {});
      focusInvalidField(check.firstErrorField);
      return;
    }

    setErrorMsg('');
    setFieldErrors({});
    setSubmitting(true);
    let refCode = generateInquiryRef();
    let timestamp = formatLagosDateTime(new Date());
    let note = 'Brief logged for support@tekbrandify.com.ng. Expect a response within 2 hours (WAT).';

    try {
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: encodeNetlifyFormPayload({
          'form-name': 'tekbrandify-sprint-inquiry',
          referenceId: refCode,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          services: selectedServices.join(', ') || '48h Rapid Sprint',
          message: message.trim(),
          lagosTimestamp: timestamp,
        }),
      });
    } catch {
      // Non-blocking outside Netlify CDN
    }

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          services: selectedServices,
          message: message.trim(),
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        setErrorMsg(
          errData?.error ||
            'Could not send your brief right now. Please try again or continue directly on WhatsApp.'
        );
        setSubmitting(false);
        return;
      }
      const data = await res.json();
      if (data?.inquiry?.referenceId) refCode = data.inquiry.referenceId;
      if (data?.inquiry?.lagosTimestamp) timestamp = data.inquiry.lagosTimestamp;
      if (data?.emailDelivery?.sent) {
        note = 'Brief delivered directly to support@tekbrandify.com.ng.';
      } else if (data?.emailDelivery?.error) {
        note = `Brief saved under ${refCode}. ${data.emailDelivery.error}`;
      }
    } catch {
      note = `Brief queued locally (${refCode}). Tap Continue on WhatsApp to connect immediately.`;
    }

    try {
      const existing = JSON.parse(localStorage.getItem('tekbrandify_inquiries') || '[]');
      existing.unshift({
        referenceId: refCode,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        services: selectedServices,
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('tekbrandify_inquiries', JSON.stringify(existing.slice(0, 20)));
    } catch {
      // Ignore storage errors
    }

    setReferenceId(refCode);
    setLagosTimestamp(timestamp);
    setDeliveryNote(note);
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <footer
      id="footer"
      className="relative w-full overflow-x-clip bg-[#070707] text-white px-[4vw] pt-[4vw] pb-[3vw] max-[1025px]:px-[5vw] max-md:pt-12 max-md:pb-10"
    >
      <img
        src="/media/footer-bg.2y6ggh6bp2suk.svg"
        alt=""
        loading="lazy"
        decoding="async"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-35"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full rounded-[2.2vw] max-md:rounded-3xl border border-white/15 bg-[#0b0b0b]/90 backdrop-blur-xl p-[4vw] max-[1025px]:p-8 max-md:p-6 space-y-[4vw] max-md:space-y-10">
        {/* Top Row: Brand + Ready Headline & CTA */}
        <div className="flex flex-wrap items-start justify-between gap-8 pb-[3vw] border-b border-white/10">
          <div className="space-y-4">
            <TekBrandifyLogo className="w-[14vw] min-w-[150px] max-w-[210px] h-auto" />
          </div>

          <div className="max-w-xl space-y-6">
            <h2 className="text-[3.4vw] leading-[1.12] font-normal max-[1025px]:text-[5.2vw] max-md:text-3xl">
              Ready to Engineer Your Brand in 48 Hours?
            </h2>
            <div>
              <AnimatedButton
                btnText="Get in Touch"
                href="#footer-inquiry"
                onClick={(e) => {
                  e.preventDefault();
                  openModal();
                }}
                className="border border-white/25! h-[48px]! px-6! text-sm!"
                textClassName="font-medium text-sm"
                bgColor="#ffffff"
                dotColor="#070707"
                hoverTextColor="#ffffff"
                textColor="#111111"
              />
            </div>
          </div>
        </div>

        {/* Middle Row: Direct Inquiry Form + Studio Contact */}
        <div
          id="footer-inquiry"
          className="grid grid-cols-12 gap-[4vw] items-start max-[1025px]:grid-cols-1 max-[1025px]:gap-10"
        >
          <div className="col-span-7 max-[1025px]:col-span-1 space-y-5" aria-live="polite">
            {submitted ? (
              <div className="rounded-2xl border border-[#F16B0D]/45 bg-[#121212] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-xl font-medium text-white">Sprint Brief Received</h4>
                  <span className="text-xs font-mono text-[#F16B0D]">{referenceId}</span>
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  Thank you, {name}. {deliveryNote}
                </p>
                {lagosTimestamp && (
                  <p className="text-xs font-mono text-white/50">Lagos WAT: {lagosTimestamp}</p>
                )}
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-6 py-3 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium inline-flex items-center justify-center text-center"
                  >
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="min-h-[48px] px-5 py-3 rounded-full border border-white/20 text-white text-sm cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    Send Another Brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 get-in-touch-form" noValidate>
                <div className="space-y-2.5">
                  <p className="text-xs uppercase tracking-wider text-white/60">
                    Select Service Pillars ({selectedServices.length} active)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_PILLARS.map((pillar) => {
                      const active = selectedServices.includes(pillar.title);
                      return (
                        <button
                          key={pillar.title}
                          type="button"
                          onClick={() => toggleService(pillar.title)}
                          aria-pressed={active}
                          className={`min-h-[40px] sm:min-h-0 px-4 py-2 rounded-full text-xs border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] ${
                            active
                              ? 'bg-linear-to-r from-[#F16B0D] to-[#E61416] border-transparent text-white font-medium'
                              : 'bg-white/5 border-white/15 text-white/75 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          {pillar.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="footer-inquiry-name" className="block text-xs font-medium text-white/75">
                      Your Name <span className="text-[#F16B0D]">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="footer-inquiry-name"
                      name="name"
                      type="text"
                      required
                      placeholder="e.g. Chidi Okonkwo"
                      maxLength={120}
                      autoComplete="name"
                      value={name}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'footer-name-error' : undefined}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearFieldError('name');
                      }}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/8 border text-white text-base sm:text-sm focus:outline-none transition-colors ${
                        fieldErrors.name
                          ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                          : 'border-white/15 focus:border-[#F16B0D]'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p id="footer-name-error" className="text-xs text-[#F16B0D]">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="footer-inquiry-email" className="block text-xs font-medium text-white/75">
                      Email Address <span className="text-[#F16B0D]">*</span>
                    </label>
                    <input
                      ref={emailInputRef}
                      id="footer-inquiry-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      required
                      placeholder="name@company.com"
                      maxLength={254}
                      autoComplete="email"
                      value={email}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'footer-email-error' : undefined}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/8 border text-white text-base sm:text-sm focus:outline-none transition-colors ${
                        fieldErrors.email
                          ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                          : 'border-white/15 focus:border-[#F16B0D]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p id="footer-email-error" className="text-xs text-[#F16B0D]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="footer-inquiry-phone" className="block text-xs font-medium text-white/75">
                    Phone / WhatsApp Number (Optional)
                  </label>
                  <input
                    ref={phoneInputRef}
                    id="footer-inquiry-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="+234 800 000 0000"
                    maxLength={40}
                    autoComplete="tel"
                    value={phone}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? 'footer-phone-error' : undefined}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/8 border text-white text-base sm:text-sm focus:outline-none transition-colors ${
                      fieldErrors.phone
                        ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                        : 'border-white/15 focus:border-[#F16B0D]'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p id="footer-phone-error" className="text-xs text-[#F16B0D]">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="footer-inquiry-brief" className="block text-xs font-medium text-white/75">
                      Project Brief &amp; Target Launch <span className="text-[#F16B0D]">*</span>
                    </label>
                    <span className="text-[11px] text-white/45 tabular-nums">
                      {message.length}/4000
                    </span>
                  </div>
                  <textarea
                    ref={messageInputRef}
                    id="footer-inquiry-brief"
                    name="message"
                    rows={4}
                    required
                    data-lenis-prevent=""
                    data-lenis-prevent-touch=""
                    data-lenis-prevent-wheel=""
                    placeholder="Describe your product goals, desired launch window, and scope..."
                    maxLength={4000}
                    value={message}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'footer-message-error' : undefined}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      clearFieldError('message');
                    }}
                    className={`w-full min-h-[120px] px-4 py-3 rounded-2xl bg-white/8 border text-white text-base sm:text-sm focus:outline-none resize-y transition-colors ${
                      fieldErrors.message
                        ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                        : 'border-white/15 focus:border-[#F16B0D]'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p id="footer-message-error" className="text-xs text-[#F16B0D]">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#F16B0D]/45 bg-[#F16B0D]/10 px-4 py-3 text-xs text-white flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-[#F16B0D] font-medium">{errorMsg}</span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-white hover:text-[#F16B0D]"
                    >
                      Chat on WhatsApp
                    </a>
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[48px] px-7 py-3.5 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium cursor-pointer hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 text-center"
                    >
                      {submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] px-6 py-3.5 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 text-white text-sm transition-colors inline-flex items-center justify-center text-center"
                    >
                      Instant WhatsApp Chat
                    </a>
                  </div>
                  <p className="text-xs text-white/55">
                    48h Rapid Sprint • 85+ Shipped • 4.4x Blended ROAS • 98% Retention
                  </p>
                </div>
              </form>
            )}
          </div>

          <div className="col-span-5 max-[1025px]:col-span-1 flex flex-col justify-between gap-8 lg:pl-8">
            <div className="space-y-4">
              <h3 className="text-xs uppercase tracking-widest text-white/50">
                Reach Out — Lagos, Nigeria
              </h3>
              <ul className="space-y-3 text-lg max-md:text-base">
                <li>
                  <a
                    href="https://wa.me/2348067820332"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/90 hover:text-[#F16B0D] transition-colors"
                  >
                    +234 806 782 0332
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:support@tekbrandify.com.ng"
                    className="text-white/90 hover:text-[#F16B0D] transition-colors break-all"
                  >
                    support@tekbrandify.com.ng
                  </a>
                </li>
              </ul>
            </div>

            <ul className="flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="size-11 rounded-full border border-white/15 bg-white/5 hover:bg-[#F16B0D] hover:border-[#F16B0D] flex items-center justify-center transition-colors duration-300"
                  >
                    <img src={social.icon} alt={social.name} className="size-4 object-contain" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Row */}
        <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-white/55">
          <p>Copyright © TekBrandify® 2026 — Lagos, Nigeria</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="text-white/65 hover:text-[#F16B0D] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="text-white/65 hover:text-[#F16B0D] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <p>
              Directed by:{' '}
              <a
                href="https://wa.me/2348067820332"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#F16B0D] transition-colors"
              >
                Michael Okpala
              </a>
            </p>
          </div>
        </div>
      </div>

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </footer>
  );
}
