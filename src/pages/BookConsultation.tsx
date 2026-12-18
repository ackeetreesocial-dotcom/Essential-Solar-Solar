import { Layout } from '../components/Layout';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Calendar, Clock, User, ClipboardCheck, ArrowRight } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ResidentialSolarIcon,
  CommercialSolarIcon,
  BatteryBoltIcon,
  ServiceToolsIcon,
} from '../components/SolarIcons';
import SEO from '../components/SEO';
import { isValidEmail, validateFormOnServer } from '../lib/formValidation';

export default function BookConsultation() {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    service: '',
    date: '',
    time: '',
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'name' | 'email' | 'phone', string>>>({});

  const nextStep = () => setStep((s) => s + 1);
  const prevStep = () => setStep((s) => s - 1);

  const handleConfirmBooking = async () => {
    setErrorMsg(null);
    const errors: Partial<Record<'name' | 'email' | 'phone', string>> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Please enter your full name.';
    }
    if (!formData.email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(formData.email)) {
      errors.email = 'Please enter a valid email address (e.g. name@example.com).';
    }
    if (formData.phone.trim() && formData.phone.trim().length < 7) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const serverCheck = await validateFormOnServer({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      });
      if (!serverCheck.valid) {
        setFieldErrors({
          name: serverCheck.errors.name,
          email: serverCheck.errors.email,
          phone: serverCheck.errors.phone,
        });
        setErrorMsg(serverCheck.errors.form || 'Please review your contact details.');
        return;
      }

      const id = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      await setDoc(doc(db, 'leads', id), {
        id,
        name: (serverCheck.sanitized?.name || formData.name.trim()).slice(0, 200),
        email: (serverCheck.sanitized?.email || formData.email.trim()).slice(0, 200),
        phone: (serverCheck.sanitized?.phone || formData.phone.trim()).slice(0, 50),
        parish: formData.address.trim() || 'Kingston & St. Andrew',
        propertyType: formData.service || 'Solar Assessment',
        message: `Site assessment booked for ${formData.date} at ${formData.time}. Location: ${formData.address || 'Jamaica'}.`,
        source: 'book-consultation',
        stage: 'new',
        createdAt: new Date().toISOString(),
        notes: '',
      });
      nextStep();
    } catch (err) {
      console.error('Failed to save consultation booking:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'leads');
      } catch {
        setErrorMsg('Unable to save your booking right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const StepIndicator = () => (
    <div className="flex justify-between items-center mb-10 max-w-md mx-auto">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="relative flex flex-col items-center gap-2 flex-1">
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center font-bodoni font-semibold tabular-nums text-sm z-10 transition-colors ${
              step >= i
                ? 'bg-[#232522] text-[#F7F4ED]'
                : 'bg-[#F7F4ED] text-[#54524C] border border-[#D6CCB9]'
            }`}
          >
            {step > i ? <CheckCircle className="w-4 h-4 text-[#B7A486]" /> : i}
          </div>
          {i < 4 && (
            <div
              className={`absolute left-1/2 top-4.5 w-full h-[2px] z-0 transition-colors ${
                step > i ? 'bg-[#785B32]' : 'bg-[#D6CCB9]'
              }`}
            />
          )}
          <span
            className={`text-[10px] font-medium uppercase tracking-[0.12em] ${
              step >= i ? 'text-[#232522]' : 'text-[#54524C]/65'
            }`}
          >
            Step {i}
          </span>
        </div>
      ))}
    </div>
  );

  const inputClass =
    'w-full bg-[#F7F4ED] border border-[#D6CCB9] px-4 py-3.5 rounded-md text-sm text-[#232522] placeholder:text-[#54524C]/60 outline-none focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15 transition-colors';

  return (
    <Layout>
      <SEO
        title="Book a Free Solar Site Assessment Jamaica"
        description="Schedule a free on-site solar energy assessment anywhere in Jamaica. Our certified engineers evaluate your roof, JPS bill, and backup needs."
        canonicalPath="/book"
      />
      <section className="pt-28 pb-20 md:pt-32 md:pb-24 bg-[#EAE4D9] min-h-[85vh]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2.5 mb-3">
              <span className="h-[1.5px] w-6 bg-[#B7A486]" aria-hidden="true" />
              <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#785B32]">
                Start Your Journey
              </span>
            </div>
            <h1 className="font-sans font-semibold text-4xl sm:text-5xl text-[#232522] tracking-[-0.02em] leading-[1.08] mb-4">
              Book your free solar audit
            </h1>
            <p className="text-base sm:text-lg text-[#54524C] max-w-2xl mx-auto leading-relaxed">
              Select a time that works for you. Our engineers will visit your site, analyze your
              consumption, and provide a full proposal.
            </p>
          </div>

          <StepIndicator />

          <div className="bg-[#F7F4ED] p-7 md:p-11 rounded-lg border border-[#D6CCB9]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-6"
                >
                  <h2 className="font-sans font-semibold text-2xl text-[#232522] text-center mb-6 tracking-[-0.015em]">
                    What kind of solar system do you need?
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      {
                        id: 'residential',
                        title: 'Residential Solar',
                        Icon: ResidentialSolarIcon,
                        text: 'For single family homes and townhouses.',
                      },
                      {
                        id: 'commercial',
                        title: 'Commercial Solar',
                        Icon: CommercialSolarIcon,
                        text: 'For offices, factories, and retail spaces.',
                      },
                      {
                        id: 'battery',
                        title: 'Battery Backup Only',
                        Icon: BatteryBoltIcon,
                        text: 'Adding storage to an existing system.',
                      },
                      {
                        id: 'maintenance',
                        title: 'Maintenance & Service',
                        Icon: ServiceToolsIcon,
                        text: 'Checkups or repairs for systems.',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, service: opt.title });
                          nextStep();
                        }}
                        className="p-6 rounded-lg border border-[#D6CCB9] bg-[#EAE4D9]/65 hover:bg-[#EAE4D9] hover:border-[#232522] transition-colors text-left flex items-start gap-4 cursor-pointer"
                      >
                        <div className="w-12 h-12 bg-[#F7F4ED] border border-[#D6CCB9] rounded-md flex items-center justify-center text-[#232522] shrink-0">
                          <opt.Icon className="w-8 h-8" />
                        </div>
                        <div>
                          <div className="font-sans font-semibold text-base text-[#232522]">
                            {opt.title}
                          </div>
                          <div className="text-xs text-[#54524C] mt-1 leading-relaxed">
                            {opt.text}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                >
                  <h2 className="font-sans font-semibold text-2xl text-[#232522] text-center mb-8 tracking-[-0.015em]">
                    When should we visit?
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                      <label className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#54524C] block">
                        Select Date
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[...Array(9)].map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, date: `Next Day +${i + 1}` })
                            }
                            className={`py-3 rounded-md font-semibold text-sm border transition-colors cursor-pointer tabular-nums ${
                              formData.date === `Next Day +${i + 1}`
                                ? 'bg-[#232522] text-[#F7F4ED] border-[#232522]'
                                : 'bg-[#EAE4D9]/65 text-[#232522] border-[#D6CCB9] hover:border-[#232522]'
                            }`}
                          >
                            Day {i + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#54524C] block">
                        Select Time Slot
                      </label>
                      <div className="space-y-2">
                        {['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setFormData({ ...formData, time: t })}
                            className={`w-full py-3.5 rounded-md font-semibold text-sm border flex items-center justify-center gap-2.5 transition-colors cursor-pointer tabular-nums ${
                              formData.time === t
                                ? 'bg-[#232522] text-[#F7F4ED] border-[#232522]'
                                : 'bg-[#EAE4D9]/65 text-[#232522] border-[#D6CCB9] hover:border-[#232522]'
                            }`}
                          >
                            <Clock
                              className={`w-4 h-4 ${
                                formData.time === t ? 'text-[#B7A486]' : 'text-[#785B32]'
                              }`}
                            />{' '}
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-10 pt-6 border-t border-[#D6CCB9]">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="text-[#785B32] font-semibold text-sm underline underline-offset-4 hover:text-[#232522] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={nextStep}
                      disabled={!formData.date || !formData.time}
                      className="es-btn-primary px-6 py-3 rounded-md text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:pointer-events-none"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-6"
                >
                  <h2 className="font-sans font-semibold text-2xl text-[#232522] text-center mb-6 tracking-[-0.015em]">
                    Tell us about yourself
                  </h2>
                  {errorMsg && (
                    <div className="p-4 rounded-md bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-sm font-medium">
                      {errorMsg}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <input
                        placeholder="Full Name *"
                        aria-label="Full Name"
                        aria-invalid={Boolean(fieldErrors.name)}
                        value={formData.name}
                        className={`${inputClass} ${fieldErrors.name ? 'border-[#A63A32]' : ''}`}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                        }}
                      />
                      {fieldErrors.name && (
                        <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        placeholder="Email Address *"
                        aria-label="Email Address"
                        aria-invalid={Boolean(fieldErrors.email)}
                        type="email"
                        value={formData.email}
                        className={`${inputClass} ${fieldErrors.email ? 'border-[#A63A32]' : ''}`}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                        }}
                      />
                      {fieldErrors.email && (
                        <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        placeholder="Phone Number"
                        aria-label="Phone Number"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        type="tel"
                        value={formData.phone}
                        className={`${inputClass} ${fieldErrors.phone ? 'border-[#A63A32]' : ''}`}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                        }}
                      />
                      {fieldErrors.phone && (
                        <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        placeholder="Parish / Town"
                        aria-label="Parish or Town"
                        value={formData.address}
                        className={inputClass}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-8 pt-6 border-t border-[#D6CCB9]">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="text-[#6B502B] font-semibold text-sm underline underline-offset-4 hover:text-[#232522] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmBooking}
                      disabled={submitting}
                      className="es-btn-primary px-6 py-3 rounded-md text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:pointer-events-none"
                    >
                      <span>{submitting ? 'Confirming...' : 'Verify Booking'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="text-center py-4"
                >
                  <div className="w-16 h-16 bg-[#EAE4D9] border border-[#D6CCB9] rounded-lg flex items-center justify-center mx-auto mb-6">
                    <ClipboardCheck className="w-8 h-8 text-[#2F5D46]" />
                  </div>
                  <h2 className="font-sans font-semibold text-3xl text-[#232522] mb-3">
                    Confirmed!
                  </h2>
                  <p className="text-[#54524C] mb-7 leading-relaxed text-sm md:text-base">
                    Your assessment for{' '}
                    <span className="text-[#232522] font-semibold">{formData.service}</span> is
                    scheduled for <br />
                    <span className="text-[#232522] font-semibold">
                      {formData.date} at {formData.time}
                    </span>
                    .
                  </p>
                  <div className="bg-[#EAE4D9] border border-[#D6CCB9] p-5 rounded-lg inline-block text-left mb-8">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="w-4 h-4 text-[#785B32]" />
                      <span className="text-sm font-semibold text-[#232522]">{formData.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-[#785B32]" />
                      <span className="text-sm font-medium text-[#54524C]">
                        Our Kingston engineering team has logged your request.
                      </span>
                    </div>
                  </div>
                  <div className="block">
                    <Link
                      to="/"
                      className="es-btn-primary px-7 py-3.5 rounded-md text-sm inline-flex items-center gap-2"
                    >
                      <span>Return Home</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </Layout>
  );
}
