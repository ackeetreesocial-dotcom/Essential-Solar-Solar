import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Home,
  Building2,
  Shield,
  Sun,
  Check,
} from 'lucide-react';
import { QuoteFormState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { isValidEmail, validateFormOnServer } from '../lib/formValidation';

const PARISHES = [
  'St. Ann',
  'St. James',
  'Kingston & St. Andrew',
  'St. Catherine',
  'Clarendon',
  'Manchester',
  'St. Elizabeth',
  'Westmoreland',
  'Hanover',
  'Trelawny',
  'St. Mary',
  'Portland',
  'St. Thomas',
];

const BILL_PRESETS = [
  'Under J$25,000',
  'J$25,000 - J$60,000',
  'J$60,000 - J$120,000',
  'Over J$120,000',
];

export default function SolarQuoteForm({
  compact = false,
  source,
}: {
  compact?: boolean;
  source?: string;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'name' | 'phone' | 'email', string>>>({});

  const [formData, setFormData] = useState<QuoteFormState>({
    name: '',
    phone: '',
    email: '',
    parish: 'St. Ann',
    monthlyBill: '',
    propertyType: 'Residential',
    message: '',
  });

  const handleNextStep = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    if (!formData.monthlyBill.trim()) {
      setValidationError('Please select or enter your estimated monthly electricity bill.');
      return;
    }

    setStep(2);
  };

  const handlePrevStep = () => {
    setValidationError(null);
    setStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const errs: Partial<Record<'name' | 'phone' | 'email', string>> = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Please enter your full name.';
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 7) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (!formData.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!isValidEmail(formData.email)) {
      errs.email = 'Please enter a valid email address (e.g. name@example.com).';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setValidationError('Please review the highlighted contact details.');
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    try {
      const serverCheck = await validateFormOnServer({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        requirePhone: true,
      });

      if (!serverCheck.valid) {
        setFieldErrors({
          name: serverCheck.errors.name,
          phone: serverCheck.errors.phone,
          email: serverCheck.errors.email,
        });
        setStatus('idle');
        setValidationError(serverCheck.errors.form || 'Please review the highlighted fields.');
        return;
      }

      const id = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      const leadSource = source || (compact ? 'scaler-savings-today' : 'solar-solutions');
      const leadData = {
        id,
        name: serverCheck.sanitized?.name || formData.name.trim(),
        phone: serverCheck.sanitized?.phone || formData.phone.trim(),
        email: serverCheck.sanitized?.email || formData.email.trim(),
        parish: formData.parish,
        monthlyBill: formData.monthlyBill.trim(),
        propertyType: formData.propertyType,
        message: 'Details to be discussed during discovery call.',
        source: leadSource,
        stage: 'new',
        createdAt: new Date().toISOString(),
        notes: '',
      };

      await setDoc(doc(db, 'leads', id), leadData);
      setStatus('success');
      setFormData({
        name: '',
        phone: '',
        email: '',
        parish: 'St. Ann',
        monthlyBill: '',
        propertyType: 'Residential',
        message: '',
      });
      setStep(1);
    } catch (err) {
      console.error('Error saving solar quote lead:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'leads');
      } catch {
        setStatus('error');
        setValidationError('Unable to submit your request right now. Please try again.');
      }
    }
  };

  const inputClass =
    'w-full bg-[#F7F4ED] border border-[#D6CCB9] rounded-md px-4 py-3 outline-none focus:bg-white focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15 transition-colors font-normal placeholder:text-[#54524C]/60 text-[#232522] text-sm';
  const labelClass = 'text-xs font-semibold text-[#232522] block mb-1.5';

  return (
    <div
      className={cn(
        'bg-[#F7F4ED] text-[#232522] rounded-lg overflow-hidden border border-[#D6CCB9]',
        compact ? 'p-6 md:p-8' : 'p-6 sm:p-9 md:p-10 flex flex-col items-center'
      )}
    >
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="flex flex-col items-center text-center py-8 md:py-12"
          >
            <div className="w-16 h-16 bg-[#EAE4D9] text-[#232522] rounded-lg border border-[#D6CCB9] flex items-center justify-center mb-5">
              <CheckCircle2 size={32} className="text-[#785B32]" />
            </div>
            <span className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#785B32] mb-2">
              Assessment Requested
            </span>
            <h3 className="font-semibold text-2xl md:text-3xl text-[#232522] mb-3 tracking-tight">
              You&apos;re all set
            </h3>
            <p className="text-[#54524C] max-w-md mb-8 text-sm md:text-base leading-relaxed">
              Thank you for requesting a solar assessment. An Essential Solar Jamaica energy
              consultant will review your energy profile and reach out within 24 hours for your
              free discovery call.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setStep(1);
              }}
              className="es-btn-primary px-7 py-3 rounded-md text-sm cursor-pointer"
            >
              Submit Another Request
            </button>
          </motion.div>
        ) : (
          <div className={cn('w-full', compact ? '' : 'max-w-2xl')}>
            <div className="mb-7">
              {!compact && (
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.10em] text-[#785B32] mb-2">
                    <Sun size={14} className="text-[#785B32]" />
                    <span>Free System Sizing</span>
                  </div>
                  <h3 className="font-semibold text-2xl sm:text-3xl text-[#232522] tracking-[-0.02em]">
                    Get your solar assessment
                  </h3>
                </div>
              )}

              {/* Progress Bar Container */}
              <div className="bg-[#EAE4D9] p-4 rounded-md border border-[#D6CCB9]">
                <div className="flex items-center justify-between text-xs font-semibold mb-2.5">
                  <span
                    className={cn(
                      'flex items-center gap-2',
                      step === 1 ? 'text-[#232522]' : 'text-[#54524C]'
                    )}
                  >
                    <span
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold',
                        step === 1 ? 'bg-[#232522] text-[#F7F4ED]' : 'bg-[#785B32] text-[#F7F4ED]'
                      )}
                    >
                      {step > 1 ? <Check size={12} strokeWidth={3} /> : '1'}
                    </span>
                    System needs
                  </span>
                  <span
                    className={cn(
                      'flex items-center gap-2',
                      step === 2 ? 'text-[#232522]' : 'text-[#54524C]'
                    )}
                  >
                    <span
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold',
                        step === 2
                          ? 'bg-[#232522] text-[#F7F4ED]'
                          : 'bg-[#F7F4ED] border border-[#D6CCB9] text-[#54524C]'
                      )}
                    >
                      2
                    </span>
                    Contact details
                  </span>
                </div>

                <div className="h-1.5 w-full bg-[#D6CCB9] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#785B32] rounded-full"
                    initial={{ width: step === 1 ? '50%' : '100%' }}
                    animate={{ width: step === 1 ? '50%' : '100%' }}
                    transition={{ duration: 0.25 }}
                  />
                </div>
              </div>
            </div>

            {validationError && (
              <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-md">
                {validationError}
              </div>
            )}

            {step === 1 && (
              <motion.form
                key="step1"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                onSubmit={handleNextStep}
                noValidate
                className="space-y-6"
              >
                <div>
                  <label className={labelClass}>Select property type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        type: 'Residential',
                        label: 'Residential',
                        desc: 'Homes & villas',
                        icon: Home,
                      },
                      {
                        type: 'Commercial',
                        label: 'Commercial',
                        desc: 'Businesses & offices',
                        icon: Building2,
                      },
                    ].map((item) => {
                      const IconComp = item.icon;
                      const isSelected = formData.propertyType === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, propertyType: item.type as any })
                          }
                          className={cn(
                            'p-4 rounded-md border text-left transition-colors flex flex-col justify-between cursor-pointer',
                            isSelected
                              ? 'bg-[#EAE4D9] border-[#232522] ring-1 ring-[#232522] text-[#232522]'
                              : 'bg-white border-[#D6CCB9] hover:border-[#232522]/50 text-[#54524C]'
                          )}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div
                              className={cn(
                                'p-2 rounded-md',
                                isSelected
                                  ? 'bg-[#232522] text-[#B7A486]'
                                  : 'bg-[#F7F4ED] text-[#232522] border border-[#D6CCB9]'
                              )}
                            >
                              <IconComp size={18} />
                            </div>
                            <div
                              className={cn(
                                'w-4 h-4 rounded-full border flex items-center justify-center',
                                isSelected
                                  ? 'border-[#232522] bg-[#232522]'
                                  : 'border-[#D6CCB9]'
                              )}
                            >
                              {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#F7F4ED]" />}
                            </div>
                          </div>
                          <div>
                            <span className="font-semibold text-sm text-[#232522] block">
                              {item.label}
                            </span>
                            <span className="text-xs text-[#54524C]">{item.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="quote-bill" className="text-xs font-semibold text-[#232522]">
                      Estimated monthly electricity bill (J$)
                    </label>
                    <span className="text-[11px] text-[#54524C]">Select range or type</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2.5">
                    {BILL_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setFormData({ ...formData, monthlyBill: preset })}
                        className={cn(
                          'py-2 px-2.5 rounded-md text-xs font-medium transition-colors border cursor-pointer',
                          formData.monthlyBill === preset
                            ? 'bg-[#232522] text-[#F7F4ED] border-[#232522]'
                            : 'bg-[#EAE4D9] text-[#232522] border-[#D6CCB9] hover:border-[#232522]'
                        )}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <input
                    id="quote-bill"
                    type="text"
                    value={formData.monthlyBill}
                    onChange={(e) => setFormData({ ...formData, monthlyBill: e.target.value })}
                    className={inputClass}
                    placeholder="Or type exact bill e.g. J$ 45,000"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="quote-parish" className={labelClass}>
                    Parish / location
                  </label>
                  <select
                    id="quote-parish"
                    value={formData.parish}
                    onChange={(e) => setFormData({ ...formData, parish: e.target.value })}
                    className={cn(inputClass, 'cursor-pointer')}
                  >
                    {PARISHES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="es-btn-primary w-full h-12 rounded-md text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue to Final Step</span>
                  <ArrowRight size={17} />
                </button>
              </motion.form>
            )}

            {step === 2 && (
              <motion.form
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
              >
                <div>
                  <label htmlFor="quote-name" className={labelClass}>
                    Full name *
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    aria-invalid={Boolean(fieldErrors.name)}
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                    }}
                    className={cn(inputClass, fieldErrors.name && 'border-[#A63A32]')}
                    required
                    placeholder="e.g. Michael Chen"
                  />
                  {fieldErrors.name && (
                    <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="quote-phone" className={labelClass}>
                      Phone number *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      className={cn(inputClass, fieldErrors.phone && 'border-[#A63A32]')}
                      required
                      placeholder="+1 (876) 000-0000"
                    />
                    {fieldErrors.phone && (
                      <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="quote-email" className={labelClass}>
                      Email address *
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                      }}
                      className={cn(inputClass, fieldErrors.email && 'border-[#A63A32]')}
                      required
                      placeholder="name@example.com"
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-[#EAE4D9] p-4 rounded-md border border-[#D6CCB9] flex items-start gap-3">
                  <Shield size={18} className="text-[#785B32] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#54524C] leading-relaxed">
                    <strong className="text-[#232522] font-semibold">Fast &amp; direct process:</strong>{' '}
                    We&apos;ll discuss rooftop, battery, and layout details during your free
                    15-minute discovery call with our local engineers.
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="es-btn-secondary px-5 h-12 rounded-md text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="es-btn-primary flex-1 h-12 rounded-md text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {status === 'submitting' ? (
                      'Submitting...'
                    ) : (
                      <>
                        <span>Submit Request for Free Assessment</span>
                        <Send size={16} />
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
