import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, Loader2, Package, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { buildWhatsAppUrl, JAMAICA_PARISHES } from '../lib/storeConstants';
import { isValidEmail, validateFormOnServer } from '../lib/formValidation';

interface ProductInquiryModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  defaultQuantity?: number;
  variantTitle?: string;
}

export default function ProductInquiryModal({
  product,
  isOpen,
  onClose,
  defaultQuantity = 1,
  variantTitle,
}: ProductInquiryModalProps) {
  const { customerProfile } = useCustomerAuth();
  const { addToCart } = useCart();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [parish, setParish] = useState<string>(JAMAICA_PARISHES[0]);
  const [propertyType, setPropertyType] = useState<'Residential' | 'Commercial'>('Residential');
  const [quantity, setQuantity] = useState(defaultQuantity);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<'name' | 'email' | 'phone', string>>>({});

  useEffect(() => {
    if (isOpen) {
      setQuantity(Math.max(1, defaultQuantity || 1));
      setSubmittedId(null);
      setError(null);
      setFieldErrors({});
      setNotes('');
      if (customerProfile) {
        setName((prev) => prev || customerProfile.name || '');
        setEmail((prev) => prev || customerProfile.email || '');
        setPhone((prev) => prev || customerProfile.phone || '');
        const defaultAddr =
          customerProfile.addresses?.find((a) => a.isDefault) || customerProfile.addresses?.[0];
        if (defaultAddr?.parish) {
          setParish(defaultAddr.parish);
        }
      }
    }
  }, [isOpen, defaultQuantity, customerProfile]);

  if (!product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const errs: Partial<Record<'name' | 'email' | 'phone', string>> = {};
    if (!name.trim() || name.trim().length < 2) errs.name = 'Please enter your full name.';
    if (!email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      errs.email = 'Please enter a valid email address (e.g. name@example.com).';
    }
    if (phone.trim() && phone.trim().length < 7) {
      errs.phone = 'Please enter a valid phone number.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const serverCheck = await validateFormOnServer({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: notes.trim(),
      });
      if (!serverCheck.valid) {
        setFieldErrors({
          name: serverCheck.errors.name,
          email: serverCheck.errors.email,
          phone: serverCheck.errors.phone,
        });
        setError(serverCheck.errors.form || 'Please review the highlighted fields.');
        return;
      }

      const leadId = `lead_inq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const qty = Math.max(1, Number(quantity) || 1);
      const itemLabel = variantTitle ? `${product.name} (${variantTitle})` : product.name;
      const estimatedTotal = (product.price || 0) * qty;

      const fullMessageLines = [
        `Product: ${itemLabel}`,
        `Product ID: ${product.id}`,
        `Requested Quantity: ${qty}`,
        `Listed Unit Price: J$${(product.price || 0).toLocaleString()}`,
        `Estimated Total: J$${estimatedTotal.toLocaleString()}`,
        notes.trim() ? `\nCustomer Notes:\n${notes.trim()}` : '',
      ].filter(Boolean);

      await setDoc(doc(db, 'leads', leadId), {
        id: leadId,
        name: (serverCheck.sanitized?.name || name.trim()).slice(0, 200),
        email: (serverCheck.sanitized?.email || email.trim()).slice(0, 200),
        phone: (serverCheck.sanitized?.phone || phone.trim()).slice(0, 50),
        parish,
        propertyType,
        source: 'product-inquiry',
        stage: 'new',
        subject: `Product Inquiry: ${itemLabel} (x${qty})`.slice(0, 180),
        message: fullMessageLines.join('\n'),
        createdAt: new Date().toISOString(),
      });

      setSubmittedId(leadId);
    } catch (err: any) {
      console.error('Failed to submit product inquiry:', err);
      setError('Unable to send inquiry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddToQuoteList = () => {
    const itemToAdd = variantTitle
      ? {
          ...product,
          name: `${product.name} - ${variantTitle}`,
        }
      : product;
    addToCart(itemToAdd, Math.max(1, Number(quantity) || 1));
    onClose();
  };

  const fieldClass =
    'w-full bg-[#F7F4ED] border border-[#D6CCB9] rounded-md px-3.5 py-2.5 text-sm text-[#232522] placeholder:text-[#54524C]/60 outline-none focus:bg-white focus:border-[#232522] transition-colors';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#232522]/65 backdrop-blur-xs cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-lg bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] shadow-xl overflow-hidden text-left"
          >
            {/* Header */}
            <div className="surface-dark bg-[#232522] text-[#F7F4ED] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6] block mb-1">
                  Product Enquiry &amp; Quote Request
                </span>
                <h3 className="font-semibold text-lg leading-snug text-[#F7F4ED]">
                  {product.name}
                  {variantTitle ? ` — ${variantTitle}` : ''}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product inquiry modal"
                className="p-1.5 rounded-md text-[#F7F4ED]/80 hover:text-[#F7F4ED] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {submittedId ? (
              <div className="p-7 text-center space-y-4">
                <div className="w-14 h-14 rounded-lg bg-[#EAE4D9] border border-[#D6CCB9] text-[#785B32] flex items-center justify-center mx-auto">
                  <CheckCircle2 size={28} />
                </div>
                <div>
                  <h4 className="font-semibold text-xl text-[#232522]">
                    Enquiry Received
                  </h4>
                  <p className="text-xs text-[#54524C] mt-1">
                    Reference:{' '}
                    <span className="font-mono font-semibold text-[#232522]">{submittedId}</span>
                  </p>
                </div>
                <p className="text-sm text-[#54524C] leading-relaxed">
                  Thank you, <strong className="text-[#232522]">{name}</strong>. Our Essential Solar
                  sales team will follow up with availability and quotation details for{' '}
                  <strong className="text-[#232522]">{product.name}</strong>.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Link
                    to="/cart"
                    onClick={onClose}
                    className="es-btn-secondary flex-1 py-3 px-4 rounded-md text-xs text-center"
                  >
                    View Quotation Basket
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="es-btn-primary flex-1 py-3 px-4 rounded-md text-xs cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
                {/* Product strip */}
                <div className="flex items-center gap-3.5 p-3 rounded-md bg-[#EAE4D9] border border-[#D6CCB9]">
                  <div className="w-14 h-14 rounded-md bg-white border border-[#D6CCB9] flex items-center justify-center p-1.5 shrink-0">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Package size={22} className="text-[#54524C]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#232522] truncate">{product.name}</div>
                    <div className="text-xs text-[#54524C] mt-0.5">
                      Listed price:{' '}
                      <strong className="text-[#232522] tabular-nums">
                        J${(product.price || 0).toLocaleString()}
                      </strong>
                    </div>
                  </div>
                  <div className="w-20">
                    <label className="block text-[10px] font-medium uppercase tracking-[0.10em] text-[#54524C] mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-full bg-white border border-[#D6CCB9] rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#232522] outline-none focus:border-[#232522] tabular-nums"
                    />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="inq-name" className="text-xs font-semibold text-[#232522] block mb-1">
                      Full Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.name)}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Your full name"
                      className={`${fieldClass} ${fieldErrors.name ? 'border-[#A63A32]' : ''}`}
                    />
                    {fieldErrors.name && (
                      <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="inq-email" className="text-xs font-semibold text-[#232522] block mb-1">
                      Email Address *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      required
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@email.com"
                      className={`${fieldClass} ${fieldErrors.email ? 'border-[#A63A32]' : ''}`}
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="inq-phone" className="text-xs font-semibold text-[#232522] block mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="(876) 000-0000"
                      className={`${fieldClass} ${fieldErrors.phone ? 'border-[#A63A32]' : ''}`}
                    />
                    {fieldErrors.phone && (
                      <p role="alert" className="text-xs text-[#8B2C25] font-medium mt-1">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#232522] block mb-1">Parish</label>
                    <select
                      value={parish}
                      onChange={(e) => setParish(e.target.value)}
                      className={`${fieldClass} cursor-pointer`}
                    >
                      {JAMAICA_PARISHES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#232522] block mb-1">
                    Application Type
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['Residential', 'Commercial'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setPropertyType(type)}
                        className={`py-2 px-3 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                          propertyType === type
                            ? 'bg-[#232522] text-[#F7F4ED] border-[#232522]'
                            : 'bg-[#EAE4D9] text-[#54524C] border-[#D6CCB9] hover:border-[#232522]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#232522] block mb-1">
                    Project Details or Questions
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ask about availability, bulk pricing, installation, or shipping..."
                    className={`${fieldClass} resize-none`}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleAddToQuoteList}
                    className="es-btn-secondary sm:w-auto px-4 py-3 rounded-md text-xs cursor-pointer"
                  >
                    Add to Quote Instead
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="es-btn-primary flex-1 py-3 px-5 rounded-md text-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Send size={15} />
                    )}
                    <span>{submitting ? 'Sending Enquiry...' : 'Send Product Enquiry'}</span>
                  </button>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    `Hello Essential Solar, I would like to enquire about ${product.name} (Qty: ${quantity}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-xs font-semibold text-[#785B32] underline underline-offset-4 hover:text-[#232522] pt-1 transition-colors"
                >
                  <MessageSquare size={14} className="text-[#785B32]" />
                  <span>Or message us directly on WhatsApp</span>
                </a>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
