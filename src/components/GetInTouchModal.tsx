import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CaseStudyProject, SERVICE_PILLARS, SHOWCASE_PROJECTS } from '../data/tekbrandifyData';
import {
  InquiryFieldKey,
  buildWhatsAppUrl,
  encodeNetlifyFormPayload,
  formatLagosDateTime,
  generateInquiryRef,
  validateInquiryPayload,
} from '../utils/copySplitter';
import { useBodyScrollLock } from '../utils/scrollLock';
import { useLenis } from './LenisProvider';

export interface ModalPrefillOptions {
  services?: string[];
  presetBrief?: string;
  prefillMessage?: string;
}

interface ModalContextValue {
  openModal: (defaultService?: string | ModalPrefillOptions) => void;
  openCaseStudy: (project: CaseStudyProject) => void;
  openCaseStudyById: (projectId: string) => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

function CloseCircleButton({
  onClick,
  ariaLabel = 'Close',
}: {
  onClick: () => void;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="relative shrink-0 size-12 md:size-14 rounded-full overflow-hidden flex items-center justify-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <div className="absolute inset-0 w-full h-full bg-linear-to-r from-[#F16B0D] to-[#E61416]" />
      <span className="relative z-2 flex items-center justify-center size-full">
        <span className="absolute h-0.5 w-4 rounded-full bg-white rotate-45 group-hover:rotate-225 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
        <span className="absolute h-0.5 w-4 rounded-full bg-white -rotate-45 group-hover:rotate-135 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
      </span>
    </button>
  );
}

export function GetInTouchModalProvider({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();
  const [isOpen, setIsOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<CaseStudyProject | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Brand Identity',
    'Web Development',
  ]);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [lagosTimestamp, setLagosTimestamp] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState<{
    sent: boolean;
    emailId?: string;
    deliveredTo?: string[];
    note?: string;
    error?: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<InquiryFieldKey, string>>>({});

  const modalScrollRef = useRef<HTMLDivElement>(null);
  const caseStudyScrollRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const anyModalOpen = isOpen || Boolean(activeProject);
  useBodyScrollLock(anyModalOpen);

  const openModal = useCallback((defaultService?: string | ModalPrefillOptions) => {
    if (typeof defaultService === 'string' && defaultService) {
      setSelectedServices((prev) =>
        prev.includes(defaultService) ? prev : [...prev, defaultService]
      );
    } else if (defaultService && typeof defaultService === 'object') {
      if (defaultService.services && defaultService.services.length > 0) {
        setSelectedServices(defaultService.services);
      }
      const briefText = defaultService.presetBrief ?? defaultService.prefillMessage;
      if (typeof briefText === 'string' && briefText.trim()) {
        setMessage(briefText.trim());
      }
    }
    setSubmitted(false);
    setDeliveryStatus(null);
    setErrorMsg('');
    setFieldErrors({});
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const openCaseStudy = useCallback((project: CaseStudyProject) => {
    setActiveProject(project);
  }, []);

  const openCaseStudyById = useCallback((projectId: string) => {
    const found = SHOWCASE_PROJECTS.find((p) => p.id === projectId);
    if (found) {
      setActiveProject(found);
    }
  }, []);

  const closeCaseStudy = useCallback(() => {
    setActiveProject(null);
  }, []);

  useEffect(() => {
    if (isOpen && modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  useEffect(() => {
    if (activeProject && caseStudyScrollRef.current) {
      caseStudyScrollRef.current.scrollTop = 0;
    }
  }, [activeProject]);

  useEffect(() => {
    if (!anyModalOpen) {
      lenis?.start();
      return;
    }
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isOpen) setIsOpen(false);
        if (activeProject) setActiveProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      lenis?.start();
    };
  }, [isOpen, activeProject, anyModalOpen, lenis]);

  const toggleService = (serviceTitle: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceTitle)
        ? prev.filter((s) => s !== serviceTitle)
        : [...prev, serviceTitle]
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

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateInquiryPayload({
      name,
      email,
      phone,
      services: selectedServices,
      message,
    });
    if (!check.valid) {
      setErrorMsg(check.error || 'Please fill in your name, email, and project brief.');
      setFieldErrors(check.fieldErrors || {});
      focusInvalidField(check.firstErrorField);
      return;
    }

    setErrorMsg('');
    setFieldErrors({});
    setSubmitting(true);
    let refCode = generateInquiryRef();
    let serverLagosTime = formatLagosDateTime(new Date());
    let emailInfo: typeof deliveryStatus = null;

    // 1. Submit to native Netlify Forms (`data-netlify="true"`) so Netlify captures & notifies support@tekbrandify.com.ng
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
          services: selectedServices.join(', ') || 'Custom 48h Sprint',
          message: message.trim(),
          lagosTimestamp: serverLagosTime,
        }),
      });
    } catch {
      // Non-blocking outside Netlify CDN
    }

    // 2. Submit to Studio API / Mailbux SMTP handler
    try {
      const response = await fetch('/api/inquiries', {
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
      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        setErrorMsg(
          errData?.error ||
            'Could not send your brief right now. Please try again or continue directly on WhatsApp.'
        );
        setSubmitting(false);
        return;
      }
      const data = await response.json();
      if (data?.inquiry?.referenceId) {
        refCode = data.inquiry.referenceId;
      }
      if (data?.inquiry?.lagosTimestamp) {
        serverLagosTime = data.inquiry.lagosTimestamp;
      }
      if (data?.emailDelivery) {
        emailInfo = data.emailDelivery;
      }
    } catch {
      emailInfo = {
        sent: false,
        note: 'Network unavailable. Your brief reference is saved locally and ready to send via WhatsApp.',
      };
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
      // Ignore storage quota errors
    }

    setReferenceId(refCode);
    setLagosTimestamp(serverLagosTime);
    setDeliveryStatus(emailInfo);
    setSubmitting(false);
    setSubmitted(true);
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const value = useMemo(
    () => ({ openModal, openCaseStudy, openCaseStudyById }),
    [openModal, openCaseStudy, openCaseStudyById]
  );

  const whatsappHref = buildWhatsAppUrl({
    name,
    email,
    services: selectedServices,
    message,
  });

  return (
    <ModalContext.Provider value={value}>
      {children}

      {/* Get in Touch Modal (mobile-safe 100dvh flex-col sheet + desktop centered dialog) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Start a Sprint"
          data-lenis-prevent=""
          data-lenis-prevent-touch=""
          data-lenis-prevent-wheel=""
          className="fixed inset-0 z-[120] flex items-end md:items-center justify-center p-0 md:px-[4vw] md:py-6 bg-black/80 backdrop-blur-md overscroll-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            data-testid="get-in-touch-dialog"
            className="relative w-full md:max-w-[88vw] xl:max-w-[75vw] h-[100dvh] md:h-auto md:max-h-[88dvh] flex flex-col overflow-hidden rounded-none md:rounded-3xl bg-[#0d0d0d]/98 border-0 md:border md:border-white/15 text-white shadow-2xl"
          >
            {/* Sticky Top Bar for Mobile — keeps Close button pinned and unobstructed */}
            <div className="md:hidden shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10 bg-[#0d0d0d]">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-widest text-[#F16B0D]">
                  48h Rapid Sprint · Lagos
                </p>
                <h2 className="text-lg font-medium text-white truncate">Start a Sprint</h2>
              </div>
              <CloseCircleButton onClick={closeModal} ariaLabel="Close inquiry dialog" />
            </div>

            {/* Desktop/Tablet Non-Scrolling Top-Right Close Button */}
            <div className="hidden md:block absolute top-6 right-6 z-20">
              <CloseCircleButton onClick={closeModal} ariaLabel="Close inquiry dialog" />
            </div>

            {/* Independently Scrollable Body Container */}
            <div
              ref={modalScrollRef}
              data-testid="get-in-touch-scroll"
              data-lenis-prevent=""
              data-lenis-prevent-touch=""
              data-lenis-prevent-wheel=""
              style={{ WebkitOverflowScrolling: 'touch' }}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 pt-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:p-8 xl:p-[3vw]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-7 lg:gap-[3vw] items-start lg:pr-10">
                {/* Studio Contact Info (Below Form on Mobile so Inputs Appear Immediately; Left Column on Desktop) */}
                <div className="order-2 lg:order-1 border-t border-white/10 pt-6 lg:border-t-0 lg:pt-0">
                  <h2 className="hidden md:block text-3xl lg:text-[4.2vw] lg:leading-[1.1]! font-normal">
                    Start a Sprint
                  </h2>
                  <p className="hidden md:block mt-3 text-sm lg:text-[1.1vw] text-white/80">
                    Partner with Michael Okpala &amp; TekBrandify® in Lagos, Nigeria. Launch in
                    48h with 4.4x blended ROAS architecture.
                  </p>
                  <div className="md:mt-6 space-y-2 text-xs md:text-sm lg:text-[0.95vw] text-white/75">
                    <p className="text-xs uppercase tracking-widest text-[#F16B0D] lg:hidden mb-2">
                      Direct Studio Desk — Lagos
                    </p>
                    <p>
                      Direct Line:{' '}
                      <a
                        href="https://wa.me/2348067820332"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white hover:text-[#F16B0D] underline transition-colors"
                      >
                        +234 806 782 0332
                      </a>
                    </p>
                    <p>
                      Email:{' '}
                      <a
                        href="mailto:support@tekbrandify.com.ng"
                        className="text-white hover:text-[#F16B0D] underline transition-colors break-all"
                      >
                        support@tekbrandify.com.ng
                      </a>
                    </p>
                    <p>Location: Lagos, Nigeria (6°27&apos;N / 3°21&apos;E • Elev. 7 m)</p>
                    <p>Time Zone: WAT (UTC+1) • Currency: Naira (NGN) • English</p>
                  </div>
                </div>

                {/* Inquiry Form (First on Mobile, Right Column on Desktop) */}
                <div className="order-1 lg:order-2 get-in-touch-form" aria-live="polite">
                  <p className="md:hidden text-xs text-white/70 leading-relaxed mb-4">
                    Partner with Michael Okpala &amp; TekBrandify® in Lagos, Nigeria. Lock your 48h
                    Rapid Sprint brief below.
                  </p>

                  {submitted ? (
                    <div className="rounded-2xl border border-[#F16B0D]/40 bg-white/5 p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg sm:text-2xl text-[#F16B0D] font-medium">
                          Inquiry Received — Sprint Queued
                        </h3>
                        {referenceId && (
                          <span className="text-xs font-mono px-2.5 py-1 rounded bg-white/10 text-white/90">
                            {referenceId}
                          </span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                        Thank you, {name}. Michael Okpala&apos;s desk has received your brief for{' '}
                        {selectedServices.join(', ') || 'Custom Engagement'}.
                      </p>
                      {lagosTimestamp && (
                        <p className="text-xs text-white/60 font-mono">
                          Logged (Lagos WAT): {lagosTimestamp}
                        </p>
                      )}
                      {deliveryStatus && (
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-xs space-y-1">
                          <p className="text-white/90 font-medium">
                            {deliveryStatus.sent
                              ? `Inbox Notification Dispatched ${deliveryStatus.emailId ? `(ID: ${deliveryStatus.emailId})` : ''}`
                              : `Email Dispatch Notice: ${deliveryStatus.error || 'Queued Locally'}`}
                          </p>
                          {deliveryStatus.deliveredTo && deliveryStatus.deliveredTo.length > 0 && (
                            <p className="text-[#F16B0D]">
                              Destination Mailbox: {deliveryStatus.deliveredTo.join(', ')}
                            </p>
                          )}
                          {deliveryStatus.note && (
                            <p className="text-white/65 leading-relaxed">{deliveryStatus.note}</p>
                          )}
                        </div>
                      )}
                      <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[48px] px-6 py-3 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium inline-flex items-center justify-center text-center"
                        >
                          Continue on WhatsApp (+234 806 782 0332)
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmitted(false)}
                          className="min-h-[48px] px-5 py-3 rounded-full border border-white/20 text-white text-sm cursor-pointer hover:bg-white/10 transition-colors"
                        >
                          Edit Brief
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleModalSubmit} className="space-y-4" noValidate>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-white/60 mb-2">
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
                                className={`min-h-[40px] md:min-h-[34px] px-3.5 py-2 md:py-1.5 rounded-full text-xs border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] ${
                                  active
                                    ? 'bg-linear-to-r from-[#F16B0D] to-[#E61416] border-transparent text-white font-medium'
                                    : 'bg-white/10 border-white/20 text-white/80 hover:border-white/50'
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
                          <label
                            htmlFor="modal-inquiry-name"
                            className="block text-xs font-medium text-white/75"
                          >
                            Your Name <span className="text-[#F16B0D]">*</span>
                          </label>
                          <input
                            ref={nameInputRef}
                            id="modal-inquiry-name"
                            name="name"
                            type="text"
                            required
                            placeholder="e.g. Chidi Okonkwo"
                            maxLength={120}
                            autoComplete="name"
                            value={name}
                            aria-invalid={Boolean(fieldErrors.name)}
                            aria-describedby={fieldErrors.name ? 'modal-name-error' : undefined}
                            onChange={(e) => {
                              setName(e.target.value);
                              clearFieldError('name');
                            }}
                            className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/12 border text-white text-base sm:text-sm focus:outline-none transition-colors ${
                              fieldErrors.name
                                ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                                : 'border-white/15 focus:border-[#F16B0D]'
                            }`}
                          />
                          {fieldErrors.name && (
                            <p id="modal-name-error" className="text-xs text-[#F16B0D]">
                              {fieldErrors.name}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="modal-inquiry-email"
                            className="block text-xs font-medium text-white/75"
                          >
                            Email Address <span className="text-[#F16B0D]">*</span>
                          </label>
                          <input
                            ref={emailInputRef}
                            id="modal-inquiry-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            required
                            placeholder="name@company.com"
                            maxLength={254}
                            autoComplete="email"
                            value={email}
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={fieldErrors.email ? 'modal-email-error' : undefined}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              clearFieldError('email');
                            }}
                            className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/12 border text-white text-base sm:text-sm focus:outline-none transition-colors ${
                              fieldErrors.email
                                ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                                : 'border-white/15 focus:border-[#F16B0D]'
                            }`}
                          />
                          {fieldErrors.email && (
                            <p id="modal-email-error" className="text-xs text-[#F16B0D]">
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="modal-inquiry-phone"
                          className="block text-xs font-medium text-white/75"
                        >
                          Phone / WhatsApp Number (Optional)
                        </label>
                        <input
                          ref={phoneInputRef}
                          id="modal-inquiry-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          placeholder="+234 800 000 0000"
                          maxLength={40}
                          autoComplete="tel"
                          value={phone}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={fieldErrors.phone ? 'modal-phone-error' : undefined}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            clearFieldError('phone');
                          }}
                          className={`w-full min-h-[48px] px-4 py-3 rounded-2xl bg-white/12 border text-white text-base sm:text-sm focus:outline-none transition-colors ${
                            fieldErrors.phone
                              ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                              : 'border-white/15 focus:border-[#F16B0D]'
                          }`}
                        />
                        {fieldErrors.phone && (
                          <p id="modal-phone-error" className="text-xs text-[#F16B0D]">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="modal-inquiry-message"
                            className="block text-xs font-medium text-white/75"
                          >
                            Project Brief, Goals &amp; Timeline <span className="text-[#F16B0D]">*</span>
                          </label>
                          <span className="text-[11px] text-white/45 tabular-nums">
                            {message.length}/4000
                          </span>
                        </div>
                        <textarea
                          ref={messageInputRef}
                          id="modal-inquiry-message"
                          name="message"
                          rows={4}
                          required
                          data-lenis-prevent=""
                          data-lenis-prevent-touch=""
                          data-lenis-prevent-wheel=""
                          placeholder="Share your goals, launch deadline, or any notes..."
                          maxLength={4000}
                          value={message}
                          aria-invalid={Boolean(fieldErrors.message)}
                          aria-describedby={fieldErrors.message ? 'modal-message-error' : undefined}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            clearFieldError('message');
                          }}
                          className={`w-full min-h-[120px] px-4 py-3 rounded-2xl bg-white/12 border text-white text-base sm:text-sm focus:outline-none resize-y transition-colors ${
                            fieldErrors.message
                              ? 'border-[#F16B0D] bg-[#F16B0D]/10 focus:border-[#F16B0D]'
                              : 'border-white/15 focus:border-[#F16B0D]'
                          }`}
                        />
                        {fieldErrors.message && (
                          <p id="modal-message-error" className="text-xs text-[#F16B0D]">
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
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline text-white hover:text-[#F16B0D]"
                          >
                            Chat on WhatsApp
                          </a>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="min-h-[48px] px-7 py-3.5 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium cursor-pointer hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 text-center"
                        >
                          {submitting ? 'Dispatching Brief...' : 'Send Project Brief'}
                        </button>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[48px] px-6 py-3.5 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 text-white text-sm font-normal transition-colors inline-flex items-center justify-center text-center"
                        >
                          Instant WhatsApp Chat
                        </a>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Case Study Quick-View Modal (mobile-safe 100dvh flex-col sheet + desktop centered dialog) */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.name}
          data-lenis-prevent=""
          data-lenis-prevent-touch=""
          data-lenis-prevent-wheel=""
          className="fixed inset-0 z-[120] flex items-end md:items-center justify-center p-0 md:px-[4vw] md:py-6 bg-black/85 backdrop-blur-md overscroll-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCaseStudy();
          }}
        >
          <div
            data-testid="case-study-dialog"
            className="relative w-full md:max-w-[90vw] xl:max-w-[78vw] h-[100dvh] md:h-auto md:max-h-[88dvh] flex flex-col overflow-hidden rounded-none md:rounded-3xl bg-[#0b0b0b] border-0 md:border md:border-white/15 text-white shadow-2xl"
          >
            {/* Mobile Sticky Close Header */}
            <div className="md:hidden shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10 bg-[#0b0b0b]">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-widest text-[#F16B0D] truncate">
                  {activeProject.tags.join(' • ')}
                </p>
                <p className="text-base font-medium text-white truncate">{activeProject.name}</p>
              </div>
              <CloseCircleButton onClick={closeCaseStudy} ariaLabel="Close case study dialog" />
            </div>

            {/* Desktop Top-Right Close Button */}
            <div className="hidden md:block absolute top-5 right-5 z-20">
              <CloseCircleButton onClick={closeCaseStudy} ariaLabel="Close case study dialog" />
            </div>

            <div
              ref={caseStudyScrollRef}
              data-lenis-prevent=""
              data-lenis-prevent-touch=""
              data-lenis-prevent-wheel=""
              style={{ WebkitOverflowScrolling: 'touch' }}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 pt-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:p-8 xl:p-[3vw]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 lg:gap-[3vw] items-start lg:pr-10">
                <div className="rounded-xl overflow-hidden bg-[#161616] border border-white/10">
                  <img
                    src={activeProject.imgSrc}
                    alt={activeProject.name}
                    className={`w-full h-[56vw] sm:h-[42vw] lg:h-[28vw] object-cover ${
                      activeProject.imgPosition === 'top' ? 'object-top' : 'object-center'
                    }`}
                  />
                </div>

                <div className="space-y-5">
                  <div className="text-xs uppercase tracking-widest text-[#F16B0D]">
                    {activeProject.tags.join('  •  ')} — {activeProject.year}
                  </div>
                  <h2 className="text-3xl sm:text-4xl lg:text-[3vw] lg:leading-[1.1] font-normal">
                    {activeProject.name}
                  </h2>
                  <p className="text-sm text-white/65">{activeProject.client}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 border-y border-white/10 tabular-nums">
                    <div>
                      <p className="text-xs text-white/50">Sprint Velocity</p>
                      <p className="text-sm font-medium text-white mt-0.5">
                        {activeProject.sprintDuration}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/50">Performance</p>
                      <p className="text-sm font-medium text-[#F16B0D] mt-0.5">
                        {activeProject.roasMetric}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/50">Commercial Outcome</p>
                      <p className="text-sm font-medium text-white mt-0.5">
                        {activeProject.retentionImpact}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs uppercase tracking-wider text-white/50">The Challenge</h4>
                    <p className="text-sm leading-relaxed text-white/80">
                      {activeProject.challenge}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs uppercase tracking-wider text-white/50">
                      TekBrandify® Architecture
                    </h4>
                    <p className="text-sm leading-relaxed text-white/80">{activeProject.solution}</p>
                  </div>

                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-white/50 mb-2">
                      Key Deliverables
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeProject.deliverables.map((item) => (
                        <li key={item} className="text-xs text-white/85 flex items-center gap-2">
                          <span className="size-1.5 rounded-full bg-[#F16B0D] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const projectPillarMap: Record<string, string[]> = {
                          'aurelia-botanicals': ['Brand Identity', 'Web Development'],
                          'nexus-ai': ['AI Integration & Automation', 'UI/UX Design'],
                          'portrait-couture': ['Web Development', 'Brand Identity'],
                          'veloce-mobility': ['UI/UX Design', 'Web Development'],
                        };
                        const mappedServices = projectPillarMap[activeProject.id] || [
                          'Brand Identity',
                          'Web Development',
                        ];
                        const briefNote = `Interested in a 48h Rapid Sprint inspired by ${activeProject.name} (${activeProject.tags.join(' • ')}).`;
                        closeCaseStudy();
                        openModal({
                          services: mappedServices,
                          presetBrief: briefNote,
                        });
                      }}
                      className="min-h-[48px] px-6 py-3 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium cursor-pointer text-center"
                    >
                      Book Similar 48h Sprint
                    </button>
                    <a
                      href={`https://wa.me/2348067820332?text=${encodeURIComponent(
                        `Hello Michael @ TekBrandify®, I just reviewed the ${activeProject.name} case study and would love to discuss a project.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] px-5 py-3 rounded-full border border-white/20 text-white text-sm hover:bg-white/10 transition-colors inline-flex items-center justify-center text-center"
                    >
                      Ask Michael on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
}

export function useGetInTouchModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error('useGetInTouchModal must be used within GetInTouchModalProvider');
  }
  return ctx;
}
