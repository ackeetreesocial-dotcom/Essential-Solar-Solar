import { Layout } from '../components/Layout';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle, MessageCircle, ExternalLink } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import SEO from '../components/SEO';
import { buildLocalBusinessSchema } from '../lib/seoSchemas';
import { isValidEmail, validateFormOnServer } from '../lib/formValidation';

type ContactErrors = Partial<Record<'firstName' | 'lastName' | 'email' | 'phone' | 'message', string>>;

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactErrors>({});
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState('Residential Solar');
  const [message, setMessage] = useState('');

  const clearFieldError = (field: keyof ContactErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors: ContactErrors = {};
    if (!firstName.trim()) errors.firstName = 'Please enter your first name.';
    if (!lastName.trim()) errors.lastName = 'Please enter your last name.';
    if (!email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address (e.g. name@example.com).';
    }
    if (!phone.trim() || phone.trim().length < 7) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstInvalid = Object.keys(errors)[0];
      const el = document.getElementById(`contact-${firstInvalid === 'firstName' ? 'first' : firstInvalid === 'lastName' ? 'last' : firstInvalid}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.focus();
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const serverCheck = await validateFormOnServer({
        name: fullName,
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        requirePhone: true,
      });

      if (!serverCheck.valid) {
        const mapped: ContactErrors = {};
        if (serverCheck.errors.name) mapped.firstName = serverCheck.errors.name;
        if (serverCheck.errors.email) mapped.email = serverCheck.errors.email;
        if (serverCheck.errors.phone) mapped.phone = serverCheck.errors.phone;
        if (serverCheck.errors.message) mapped.message = serverCheck.errors.message;
        setFieldErrors(mapped);
        setErrorMsg(serverCheck.errors.form || 'Please review the highlighted fields.');
        return;
      }

      const id = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      await setDoc(doc(db, 'leads', id), {
        id,
        name: (serverCheck.sanitized?.name || fullName).slice(0, 200),
        email: (serverCheck.sanitized?.email || email.trim()).slice(0, 200),
        phone: (serverCheck.sanitized?.phone || phone.trim()).slice(0, 50),
        propertyType: interest,
        message: message.trim() || `Inquiry regarding ${interest}`,
        source: 'contact-form',
        stage: 'new',
        createdAt: new Date().toISOString(),
        notes: '',
      });
      setSubmitted(true);
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      console.error('Failed to submit contact inquiry:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'leads');
      } catch {
        setErrorMsg(
          'Unable to send message right now. Please try again or email info@essentialsolar.jm.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getInputClass = (hasError?: boolean) =>
    `w-full bg-[#F7F4ED] border rounded-md px-4 py-3 text-sm text-[#232522] placeholder:text-[#4A4842]/70 focus:ring-2 outline-none transition-colors ${
      hasError
        ? 'border-[#A63A32] focus:border-[#A63A32] focus:ring-[#A63A32]/15'
        : 'border-[#D6CCB9] focus:border-[#232522] focus:ring-[#232522]/15'
    }`;

  return (
    <Layout>
      <SEO
        title="Contact Essential Solar Jamaica | Kingston HQ & Showroom"
        description="Contact Essential Solar Jamaica at 23 Hope Road, Kingston 6 or Shop 12, Premier Plaza. Call 876-852-4907, WhatsApp, or send a solar enquiry online."
        canonicalPath="/contact"
        schema={buildLocalBusinessSchema()}
      />
      <section className="pt-28 pb-20 md:pt-32 md:pb-24 bg-[#F7F4ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: Contact Information */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="h-[1.5px] w-6 bg-[#B7A486]" aria-hidden="true" />
                <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#6B502B]">
                  Get In Touch
                </span>
              </div>
              <h1 className="font-sans font-semibold text-4xl sm:text-[46px] text-[#232522] tracking-[-0.02em] leading-[1.08] mb-4">
                Have questions? We&apos;re here to help.
              </h1>
              <p className="text-base sm:text-lg text-[#4A4842] leading-relaxed mb-8">
                Whether you&apos;re ready to start or just exploring options, our team of energy
                experts is ready to assist you.
              </p>

              <div className="space-y-4">
                <div className="flex gap-5 bg-[#EAE4D9] p-6 rounded-lg border border-[#D6CCB9]">
                  <div className="w-11 h-11 bg-[#232522] rounded-md flex items-center justify-center shrink-0">
                    <MapPin className="text-[#B7A486] w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-sans font-semibold text-lg text-[#232522] mb-1">
                      Our Locations
                    </h2>
                    <p className="text-[#4A4842] text-sm">
                      <span className="font-semibold text-[#232522]">Kingston HQ:</span> 23 Hope
                      Road, Kingston 6, Jamaica
                    </p>
                    <p className="text-[#4A4842] text-sm mt-1">
                      <span className="font-semibold text-[#232522]">Showroom:</span> Shop 12,
                      Premier Plaza, Kingston 10, Jamaica
                    </p>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Shop+12+Premier+Plaza+Kingston+10+Jamaica"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B502B] underline underline-offset-4 hover:text-[#232522] mt-2.5 transition-colors"
                    >
                      <span>Get Directions on Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex gap-5 bg-[#EAE4D9] p-6 rounded-lg border border-[#D6CCB9]">
                  <div className="w-11 h-11 bg-[#232522] rounded-md flex items-center justify-center shrink-0">
                    <Phone className="text-[#B7A486] w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-sans font-semibold text-lg text-[#232522] mb-1">Call Us</h2>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold text-[#6B502B] tabular-nums">
                      <a
                        href="tel:+18768524907"
                        className="underline underline-offset-4 hover:text-[#232522] transition-colors"
                      >
                        876-852-4907
                      </a>
                      <span className="text-[#6B502B]" aria-hidden="true">
                        ·
                      </span>
                      <a
                        href="tel:+18764083525"
                        className="underline underline-offset-4 hover:text-[#232522] transition-colors"
                      >
                        876-408-3525
                      </a>
                      <span className="text-[#6B502B]" aria-hidden="true">
                        ·
                      </span>
                      <a
                        href="tel:+18764775413"
                        className="underline underline-offset-4 hover:text-[#232522] transition-colors"
                      >
                        876-477-5413
                      </a>
                    </div>
                    <p className="text-[#4A4842] text-[11px] uppercase tracking-[0.08em] mt-2 font-medium">
                      Mon–Fri 9:00 a.m.–5:00 p.m.
                    </p>
                  </div>
                </div>

                <div className="flex gap-5 bg-[#EAE4D9] p-6 rounded-lg border border-[#D6CCB9]">
                  <div className="w-11 h-11 bg-[#232522] rounded-md flex items-center justify-center shrink-0">
                    <MessageCircle className="text-[#B7A486] w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-sans font-semibold text-lg text-[#232522] mb-0.5">
                      WhatsApp
                    </h2>
                    <a
                      href="https://wa.me/18768429109"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#6B502B] font-semibold text-sm underline underline-offset-4 hover:text-[#232522] transition-colors"
                    >
                      <span>Message Essential Solar (876-842-9109)</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex gap-5 bg-[#EAE4D9] p-6 rounded-lg border border-[#D6CCB9]">
                  <div className="w-11 h-11 bg-[#232522] rounded-md flex items-center justify-center shrink-0">
                    <Mail className="text-[#B7A486] w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-sans font-semibold text-lg text-[#232522] mb-0.5">
                      Email Us
                    </h2>
                    <a
                      href="mailto:info@essentialsolar.jm"
                      className="text-[#6B502B] font-semibold text-sm underline underline-offset-4 hover:text-[#232522] transition-colors"
                    >
                      info@essentialsolar.jm
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Inquiry Form */}
            <div className="lg:col-span-6">
              <div className="bg-[#EAE4D9] p-7 sm:p-9 md:p-10 rounded-lg border border-[#D6CCB9]">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-14 text-center"
                  >
                    <div className="w-16 h-16 bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg flex items-center justify-center mx-auto mb-5">
                      <CheckCircle className="w-8 h-8 text-[#2F5D46]" aria-hidden="true" />
                    </div>
                    <h2 className="font-sans font-semibold text-3xl text-[#232522] mb-3">
                      Message Sent
                    </h2>
                    <p className="text-[#4A4842] mb-8 text-base">
                      Thank you for reaching out. One of our experts will contact you within 24
                      hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="text-[#6B502B] font-semibold text-sm underline underline-offset-4 cursor-pointer hover:text-[#232522] transition-colors"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <>
                    <h2 className="font-sans font-semibold text-2xl text-[#232522] tracking-[-0.015em] mb-6 pb-4 border-b border-[#D6CCB9]">
                      Send a quick message
                    </h2>
                    {errorMsg && (
                      <div
                        role="alert"
                        className="mb-6 p-4 rounded-md bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#8B2C25] text-sm font-medium"
                      >
                        {errorMsg}
                      </div>
                    )}
                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-first"
                            className="text-xs font-semibold text-[#232522] block"
                          >
                            First name *
                          </label>
                          <input
                            id="contact-first"
                            type="text"
                            required
                            aria-invalid={Boolean(fieldErrors.firstName)}
                            value={firstName}
                            onChange={(e) => {
                              setFirstName(e.target.value);
                              clearFieldError('firstName');
                            }}
                            className={getInputClass(Boolean(fieldErrors.firstName))}
                          />
                          {fieldErrors.firstName && (
                            <p role="alert" className="text-xs text-[#8B2C25] font-medium">
                              {fieldErrors.firstName}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-last"
                            className="text-xs font-semibold text-[#232522] block"
                          >
                            Last name *
                          </label>
                          <input
                            id="contact-last"
                            type="text"
                            required
                            aria-invalid={Boolean(fieldErrors.lastName)}
                            value={lastName}
                            onChange={(e) => {
                              setLastName(e.target.value);
                              clearFieldError('lastName');
                            }}
                            className={getInputClass(Boolean(fieldErrors.lastName))}
                          />
                          {fieldErrors.lastName && (
                            <p role="alert" className="text-xs text-[#8B2C25] font-medium">
                              {fieldErrors.lastName}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="text-xs font-semibold text-[#232522] block"
                        >
                          Email address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          aria-invalid={Boolean(fieldErrors.email)}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            clearFieldError('email');
                          }}
                          placeholder="name@example.com"
                          className={getInputClass(Boolean(fieldErrors.email))}
                        />
                        {fieldErrors.email && (
                          <p role="alert" className="text-xs text-[#8B2C25] font-medium">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-phone"
                          className="text-xs font-semibold text-[#232522] block"
                        >
                          Phone number *
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          required
                          aria-invalid={Boolean(fieldErrors.phone)}
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            clearFieldError('phone');
                          }}
                          placeholder="(876) 000-0000"
                          className={getInputClass(Boolean(fieldErrors.phone))}
                        />
                        {fieldErrors.phone && (
                          <p role="alert" className="text-xs text-[#8B2C25] font-medium">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-interest"
                          className="text-xs font-semibold text-[#232522] block"
                        >
                          I&apos;m interested in
                        </label>
                        <select
                          id="contact-interest"
                          value={interest}
                          onChange={(e) => setInterest(e.target.value)}
                          className={`${getInputClass(false)} cursor-pointer`}
                        >
                          <option>Residential Solar</option>
                          <option>Commercial Solar</option>
                          <option>Battery Backup Only</option>
                          <option>Solar Hardware &amp; Equipment</option>
                          <option>Maintenance Request</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-message"
                          className="text-xs font-semibold text-[#232522] block"
                        >
                          Your message
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            clearFieldError('message');
                          }}
                          className={`${getInputClass(Boolean(fieldErrors.message))} resize-none`}
                        />
                        {fieldErrors.message && (
                          <p role="alert" className="text-xs text-[#8B2C25] font-medium">
                            {fieldErrors.message}
                          </p>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="es-btn-primary w-full min-h-[48px] rounded-md text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                        <Send className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
