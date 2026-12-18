import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useDiscounts } from '../context/DiscountContext';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  Landmark,
  Truck,
  CheckCircle2,
  ArrowRight,
  Tag,
  X,
  Sparkles,
  Building,
  MapPin,
  Clock,
  Phone,
  AlertCircle,
  Loader2,
  FileText,
  MessageSquare,
  Package,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { DiscountCoupon, ShippingRate, PickupLocation } from '../types';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { collection, query, onSnapshot, orderBy, doc, setDoc } from 'firebase/firestore';
import { db, cleanUndefined } from '../firebase';
import { cn } from '../lib/utils';
import {
  DEFAULT_FALLBACK_SHIPPING_FEE,
  DEFAULT_GCT_RATE,
  buildWhatsAppUrl,
} from '../lib/storeConstants';
import { getEffectiveShippingRates, resolveShippingRate } from '../lib/shippingZones';
import SEO from '../components/SEO';
import { validateFormOnServer } from '../lib/formValidation';

interface SubmittedSnapshot {
  id: string;
  items: { id: string; name: string; quantity: number; price: number }[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  gct: number;
  gctPercentLabel: number;
  delivery: number;
  isDeliveryPending: boolean;
  total: number;
  email: string;
  fullName: string;
  phone: string;
  fulfillmentType: 'shipping' | 'pickup';
  fulfillmentLocation: string;
  applicationType: 'Residential' | 'Commercial';
  projectNotes: string;
}

type FieldErrorKey = 'email' | 'phone' | 'fullName' | 'address' | 'city' | 'parish' | 'pickup';

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const { validateDiscount } = useDiscounts();
  const { customerProfile } = useCustomerAuth();
  const { inventoryManagementEnabled, storeConfig } = useStoreSettings();

  const [isSuccess, setIsSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [placedOrderTotal, setPlacedOrderTotal] = useState(0);
  const [submittedSnapshot, setSubmittedSnapshot] = useState<SubmittedSnapshot | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [isSimulatedWebhookLoading, setIsSimulatedWebhookLoading] = useState(false);
  const [webhookMessage, setWebhookMessage] = useState('');

  const [rates, setRates] = useState<ShippingRate[]>([]);
  const [pickups, setPickups] = useState<PickupLocation[]>([]);
  const [dbLoading, setDbLoading] = useState(true);

  const [fulfillmentType, setFulfillmentType] = useState<'shipping' | 'pickup'>('shipping');
  const [selectedPickupId, setSelectedPickupId] = useState<string>('');
  const [applicationType, setApplicationType] = useState<'Residential' | 'Commercial'>('Residential');
  const [projectNotes, setProjectNotes] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    fullName: '',
    address: '',
    city: '',
    parish: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});

  useEffect(() => {
    const ratesQuery = query(collection(db, 'shipping_rates'), orderBy('sort_order', 'asc'));
    const unsubRates = onSnapshot(
      ratesQuery,
      (snap) => {
        const parsed: ShippingRate[] = [];
        snap.forEach((d) => {
          const item = { id: d.id, ...d.data() } as ShippingRate;
          if (item.is_active) parsed.push(item);
        });
        setRates(parsed);
      },
      (err) => console.warn('Failed fetching active rates:', err)
    );

    const pickupsQuery = collection(db, 'pickup_locations');
    const unsubPickups = onSnapshot(
      pickupsQuery,
      (snap) => {
        const parsed: PickupLocation[] = [];
        snap.forEach((d) => {
          const item = { id: d.id, ...d.data() } as PickupLocation;
          if (item.is_active) parsed.push(item);
        });
        setPickups(parsed);

        const def = parsed.find((p) => p.is_default) || parsed[0];
        if (def) {
          setSelectedPickupId(def.id);
        }
        setDbLoading(false);
      },
      (err) => {
        console.warn('Failed fetching pickups storefronts:', err);
        setDbLoading(false);
      }
    );

    return () => {
      unsubRates();
      unsubPickups();
    };
  }, []);

  useEffect(() => {
    if (customerProfile) {
      const defaultAddr =
        customerProfile.addresses?.find((a) => a.isDefault) || customerProfile.addresses?.[0];
      setFormData((prev) => ({
        fullName: prev.fullName || customerProfile.name || '',
        email: prev.email || customerProfile.email || '',
        phone: prev.phone || customerProfile.phone || '',
        address: prev.address || defaultAddr?.street || '',
        city: prev.city || (defaultAddr?.id ? 'Local Jamaica Parish' : ''),
        parish: prev.parish || defaultAddr?.parish || '',
      }));
    }
  }, [customerProfile]);

  const handleSavedAddressSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const addrId = e.target.value;
    if (!addrId) return;
    const selected = customerProfile?.addresses?.find((a) => a.id === addrId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        address: selected.street,
        parish: selected.parish,
        phone: selected.phone,
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.address;
        delete next.parish;
        delete next.phone;
        return next;
      });
    }
  };

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer'>('card');
  const [isPlacing, setIsPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);

  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCoupon | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [isValidatingCode, setIsValidatingCode] = useState(false);

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    setDiscountError(null);
    setIsValidatingCode(true);
    try {
      const discount = await validateDiscount(discountCode, formData.email);
      if (discount) {
        if (discount.minPurchase && totalPrice < discount.minPurchase) {
          setDiscountError(
            `Minimum purchase amount of $${discount.minPurchase.toLocaleString()} JMD required to apply code "${discount.code}".`
          );
          return;
        }

        if (discount.appliesTo === 'category' && discount.targetCategory) {
          const matchingItems = cart.filter(
            (item) =>
              (item as any).category?.toLowerCase().trim() ===
              discount.targetCategory?.toLowerCase().trim()
          );
          if (matchingItems.length === 0) {
            setDiscountError(
              `Code "${discount.code}" only applies to category "${discount.targetCategory}". No matching items in your cart.`
            );
            return;
          }
        } else if (
          discount.appliesTo === 'specific_products' &&
          discount.targetProductIds &&
          discount.targetProductIds.length > 0
        ) {
          const targetIds = discount.targetProductIds;
          const matchingItems = cart.filter(
            (item) =>
              targetIds.includes(item.id) || targetIds.includes((item as any).originalProductId)
          );
          if (matchingItems.length === 0) {
            setDiscountError(
              `Code "${discount.code}" only applies to specific selected products. None are currently in your cart.`
            );
            return;
          }
        }

        setAppliedDiscount(discount);
        setDiscountCode('');
      } else {
        setDiscountError('Invalid or expired discount code');
      }
    } catch (e: any) {
      setDiscountError(e?.message || 'Error validating coupon code');
    } finally {
      setIsValidatingCode(false);
    }
  };

  const removeDiscount = () => setAppliedDiscount(null);

  const calculateDiscountAmount = () => {
    if (!appliedDiscount) return 0;

    let eligibleSubtotal = totalPrice;
    if (appliedDiscount.appliesTo === 'category' && appliedDiscount.targetCategory) {
      eligibleSubtotal = cart
        .filter(
          (item) =>
            (item as any).category?.toLowerCase().trim() ===
            appliedDiscount.targetCategory?.toLowerCase().trim()
        )
        .reduce((sum, item) => sum + item.price * item.quantity, 0);
    } else if (
      appliedDiscount.appliesTo === 'specific_products' &&
      appliedDiscount.targetProductIds
    ) {
      const targetIds = appliedDiscount.targetProductIds;
      eligibleSubtotal = cart
        .filter(
          (item) =>
            targetIds.includes(item.id) || targetIds.includes((item as any).originalProductId)
        )
        .reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    if (appliedDiscount.type === 'Percentage') {
      return eligibleSubtotal * (parseFloat(appliedDiscount.value) / 100);
    }
    if (appliedDiscount.type === 'Fixed Amount') {
      return Math.min(eligibleSubtotal, parseFloat(appliedDiscount.value));
    }
    return 0;
  };

  const discountAmount = calculateDiscountAmount();
  const discountedSubtotal = Math.max(0, totalPrice - discountAmount);
  const gctRate =
    typeof storeConfig?.markets?.taxPercentage === 'number'
      ? storeConfig.markets.taxPercentage / 100
      : DEFAULT_GCT_RATE;
  const gctPercentLabel = Math.round(gctRate * 100);
  const gct = discountedSubtotal * gctRate;

  const isDeliveryPending = fulfillmentType === 'shipping' && !formData.parish.trim();
  const effectiveRates = getEffectiveShippingRates(rates);
  const matchedShippingRate =
    fulfillmentType === 'shipping' && !isDeliveryPending
      ? resolveShippingRate(effectiveRates, {
          parish: formData.parish,
          city: formData.city,
          address: formData.address,
        })
      : undefined;

  const calculateDeliveryCharge = () => {
    if (fulfillmentType === 'pickup') return 0;
    if (isDeliveryPending) return 0;
    if (appliedDiscount?.type === 'Free Shipping') return 0;

    if (!matchedShippingRate) return DEFAULT_FALLBACK_SHIPPING_FEE;
    if (
      matchedShippingRate.free_shipping_threshold &&
      discountedSubtotal >= matchedShippingRate.free_shipping_threshold
    ) {
      return 0;
    }

    return matchedShippingRate.rate;
  };

  const delivery = calculateDeliveryCharge();
  const total = discountedSubtotal + gct + delivery;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as FieldErrorKey]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name as FieldErrorKey];
        return next;
      });
    }
  };

  const validateFields = (): Partial<Record<FieldErrorKey, string>> => {
    const errors: Partial<Record<FieldErrorKey, string>> = {};
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedName = formData.fullName.trim();

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!trimmedPhone) {
      errors.phone = 'Please enter your phone number.';
    } else if (trimmedPhone.replace(/\D/g, '').length < 7) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (!trimmedName) {
      errors.fullName = 'Please enter your full name.';
    }

    if (fulfillmentType === 'shipping') {
      if (!formData.address.trim()) {
        errors.address = 'Please enter your street address.';
      }
      if (!formData.city.trim()) {
        errors.city = 'Please enter your city or town.';
      }
      if (!formData.parish.trim()) {
        errors.parish = 'Please select your delivery parish.';
      }
    } else if (!selectedPickupId) {
      errors.pickup = 'Please choose an active storefront for self-collection.';
    }

    return errors;
  };

  const scrollToFirstError = (errors: Partial<Record<FieldErrorKey, string>>) => {
    const fieldOrder: { key: FieldErrorKey; elementId: string }[] = [
      { key: 'email', elementId: 'checkout-email' },
      { key: 'phone', elementId: 'checkout-phone' },
      {
        key: 'fullName',
        elementId: fulfillmentType === 'pickup' ? 'pickup-name' : 'checkout-name',
      },
      { key: 'address', elementId: 'checkout-address' },
      { key: 'city', elementId: 'checkout-city' },
      { key: 'parish', elementId: 'checkout-parish' },
      { key: 'pickup', elementId: 'pickup-locations-group' },
    ];

    const firstMatch = fieldOrder.find((item) => Boolean(errors[item.key]));
    if (!firstMatch) return;

    const el = document.getElementById(firstMatch.elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof (el as HTMLInputElement).focus === 'function') {
        (el as HTMLInputElement).focus({ preventScroll: true });
      }
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlaceError(null);

    const validationErrors = validateFields();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      scrollToFirstError(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsPlacing(true);

    try {
      const serverCheck = await validateFormOnServer({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: projectNotes.trim(),
        requirePhone: true,
      });
      if (!serverCheck.valid) {
        const mappedErrors: Partial<Record<FieldErrorKey, string>> = {};
        if (serverCheck.errors.name) mappedErrors.fullName = serverCheck.errors.name;
        if (serverCheck.errors.email) mappedErrors.email = serverCheck.errors.email;
        if (serverCheck.errors.phone) mappedErrors.phone = serverCheck.errors.phone;
        setFieldErrors(mappedErrors);
        scrollToFirstError(mappedErrors);
        setPlaceError(serverCheck.errors.form || 'Please review the highlighted fields.');
        setIsPlacing(false);
        return;
      }
    } catch {
      // Allow submission to proceed if server validation endpoint is temporarily unreachable
    }

    const currentPickupObj = pickups.find((p) => p.id === selectedPickupId);
    const fulfillmentLoc =
      fulfillmentType === 'pickup'
        ? currentPickupObj?.name || 'Kingston Main Store'
        : `${formData.address.trim()}, ${formData.city.trim()}, ${formData.parish}`;

    const snapshotBase: Omit<SubmittedSnapshot, 'id'> = {
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal: discountedSubtotal,
      discountAmount,
      discountCode: appliedDiscount?.code || undefined,
      gct,
      gctPercentLabel,
      delivery,
      isDeliveryPending,
      total,
      email: formData.email.trim().toLowerCase(),
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      fulfillmentType,
      fulfillmentLocation: fulfillmentLoc,
      applicationType,
      projectNotes: projectNotes.trim(),
    };

    const resolvedZoneName = matchedShippingRate?.name || formData.parish;

    const checkoutPayload = {
      customerName: formData.fullName.trim(),
      customerEmail: formData.email.trim().toLowerCase(),
      customerPhone: formData.phone.trim(),
      shippingAddress:
        fulfillmentType === 'pickup'
          ? `STORE COLL / PICKUP: ${currentPickupObj?.name || 'Main Warehouse'} - Address: ${currentPickupObj?.address || ''}`
          : `${formData.address.trim()}, ${formData.city.trim()}`,
      city: fulfillmentType === 'pickup' ? '' : formData.city.trim(),
      parish: fulfillmentType === 'pickup' ? 'Kingston' : resolvedZoneName,
      fulfillment_type: fulfillmentType,
      shipping_cost: delivery,
      shipping_rate_id: fulfillmentType === 'pickup' ? null : matchedShippingRate?.id || null,
      shipping_parish: fulfillmentType === 'pickup' ? null : resolvedZoneName,
      pickup_location_id: fulfillmentType === 'pickup' ? selectedPickupId : null,
      applicationType,
      projectNotes: projectNotes.trim(),
      cartItems: cart.map((item) => ({
        id: item.id,
        originalProductId: (item as any).originalProductId || item.id,
        variantId: (item as any).variantId || undefined,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
      discountCode: appliedDiscount?.code || '',
      discountAmount: discountAmount,
      subtotal: discountedSubtotal,
      taxes: gct,
      total: total,
    };

    if (!inventoryManagementEnabled) {
      try {
        const quoteOrderId = `ESQ-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
        const quoteDate = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });
        const totalQty = cart.reduce((acc, item) => acc + item.quantity, 0);
        const trimmedProjectNotes = projectNotes.trim();
        const combinedOrderNotes = [
          `Application Type: ${applicationType}`,
          trimmedProjectNotes ? `Project Details: ${trimmedProjectNotes}` : null,
        ]
          .filter(Boolean)
          .join('\n');

        const quoteOrderDoc = cleanUndefined({
          id: quoteOrderId,
          customerName: formData.fullName.trim(),
          customerEmail: formData.email.trim().toLowerCase(),
          customerPhone: formData.phone.trim(),
          date: quoteDate,
          orderType: 'quotation',
          status: 'pending',
          paymentStatus: 'quote_requested',
          fulfillmentStatus: 'unfulfilled',
          fulfillment_method: fulfillmentType === 'pickup' ? 'pickup' : 'delivery',
          fulfillment_type: fulfillmentType,
          shipping_cost: delivery,
          shipping_total: delivery,
          shipping_rate_id: fulfillmentType === 'pickup' ? undefined : matchedShippingRate?.id,
          shipping_parish: fulfillmentType === 'pickup' ? undefined : resolvedZoneName,
          pickup_location_id: fulfillmentType === 'pickup' ? selectedPickupId : undefined,
          fulfillmentLocation: fulfillmentLoc,
          shippingAddress: checkoutPayload.shippingAddress,
          parish: checkoutPayload.parish,
          items: totalQty,
          lineItems: cart.map((item) => ({
            id: item.id,
            productId: (item as any).originalProductId || item.id,
            productName: item.name,
            price: item.price,
            quantity: item.quantity,
            imageUrl: item.imageUrl || '',
          })),
          discountCode: appliedDiscount?.code || '',
          discountAmount,
          subtotal: discountedSubtotal,
          taxes: gct,
          total,
          grand_total: total,
          applicationType,
          projectNotes: trimmedProjectNotes || undefined,
          tags: ['quotation', applicationType.toLowerCase()],
          notes: combinedOrderNotes,
          createdAt: new Date().toISOString(),
        });

        await setDoc(doc(db, 'orders', quoteOrderId), quoteOrderDoc);

        const leadId = `lead_quote_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const itemSummary = cart
          .map(
            (item) =>
              `- ${item.name} x${item.quantity} (J$${(item.price * item.quantity).toLocaleString()})`
          )
          .join('\n');

        const leadMessageParts = [
          `Quote Request ID: ${quoteOrderId}`,
          `Application Type: ${applicationType}`,
          `Fulfillment: ${fulfillmentLoc}`,
          `Estimated Total: J$${total.toLocaleString()}`,
          trimmedProjectNotes ? `\nProject Details:\n${trimmedProjectNotes}` : null,
          `\nRequested Equipment:\n${itemSummary}`,
        ].filter(Boolean);

        await setDoc(doc(db, 'leads', leadId), {
          id: leadId,
          name: formData.fullName.trim().slice(0, 200),
          email: formData.email.trim().slice(0, 200),
          phone: formData.phone.trim().slice(0, 50),
          parish: fulfillmentType === 'pickup' ? 'Store Pickup' : resolvedZoneName,
          propertyType: applicationType,
          source: 'quote-order',
          stage: 'new',
          subject: `Quote Request #${quoteOrderId} (${applicationType})`.slice(0, 180),
          message: leadMessageParts.join('\n'),
          createdAt: new Date().toISOString(),
        });

        // Best-effort notification dispatch when SendGrid is configured on the server.
        fetch('/api/notifications/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_trigger: 'order_placed',
            to: formData.email.trim().toLowerCase(),
            data: {
              customer_name: formData.fullName.trim(),
              order_number: quoteOrderId,
              fulfillment_type: fulfillmentType,
              shipping_parish: resolvedZoneName,
              shipping_address: fulfillmentLoc,
              shipping_cost: delivery,
              subtotal: discountedSubtotal,
              total,
              grand_total: total,
              lineItems: cart.map((item) => ({
                productName: item.name,
                quantity: item.quantity,
                price: item.price,
              })),
            },
          }),
        }).catch(() => {});

        setPlacedOrderId(quoteOrderId);
        setPlacedOrderTotal(total);
        setSubmittedSnapshot({ ...snapshotBase, id: quoteOrderId });
        setIsSuccess(true);
        clearCart();
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      } catch (err: any) {
        console.error('Quotation submission error:', err);
        setPlaceError(err?.message || 'Unable to submit your quote request. Please try again.');
      } finally {
        setIsPlacing(false);
      }
      return;
    }

    try {
      const response = await fetch('/api/payments/fygaro/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checkoutPayload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error initiating secure checkout session');
      }

      const result = await response.json();
      if (result.success) {
        setPlacedOrderId(result.orderId);
        setCheckoutUrl(result.checkoutUrl);
        setPaymentReference(result.paymentReference);
        setPlacedOrderTotal(total);
        setSubmittedSnapshot({ ...snapshotBase, id: result.orderId });
        setIsSuccess(true);
        clearCart();
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      } else {
        throw new Error('Failed to create order checkout session');
      }
    } catch (err: any) {
      console.error('Secure Checkout error:', err);
      setPlaceError(err.message || 'An error occurred during order initialization.');
    } finally {
      setIsPlacing(false);
    }
  };

  const triggerSimulatedWebhook = async () => {
    setIsSimulatedWebhookLoading(true);
    setWebhookMessage('');
    try {
      const response = await fetch('/api/payments/fygaro/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: placedOrderId,
          reference: paymentReference,
          amount: placedOrderTotal,
          status: 'success',
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Webhook verification failed');
      }

      await response.json();
      setWebhookMessage(
        'Simulated Fygaro Payment Webhook processed successfully by backend server. Stock adjusted and order updated to PAID.'
      );
    } catch (err: any) {
      console.error('Simulated webhook failed:', err);
      setWebhookMessage(`Verification failed: ${err.message}`);
    } finally {
      setIsSimulatedWebhookLoading(false);
    }
  };

  const getFieldClass = (key?: FieldErrorKey) =>
    cn(
      'w-full bg-white border rounded-md p-3.5 text-sm text-[#232522] outline-none transition-colors placeholder:text-[#54524C]/65',
      key && fieldErrors[key]
        ? 'border-[#A63A32] ring-2 ring-[#A63A32]/15 focus:border-[#A63A32]'
        : 'border-[#C8BFA8] focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15'
    );
  const labelClass = 'text-xs font-semibold text-[#232522] block mb-1.5';

  if (isSuccess) {
    const isQuoteConfirmation = !checkoutUrl;
    const whatsappFollowUpUrl = buildWhatsAppUrl(
      `Hi Essential Solar, I just submitted ${isQuoteConfirmation ? 'quote request' : 'order'} ${placedOrderId} (${submittedSnapshot?.fullName || formData.fullName}). Could you share an update?`
    );

    return (
      <div className="min-h-screen bg-[#EAE4D9] flex flex-col items-center justify-center p-4 py-14">
        <SEO
          title={isQuoteConfirmation ? 'Quote Request Received' : 'Order Confirmation'}
          description="Confirmation of your Essential Solar Jamaica quote request or equipment order."
          canonicalPath="/checkout"
          noindex
        />
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-2xl w-full bg-[#F7F4ED] p-7 md:p-10 rounded-lg border border-[#D6CCB9]"
        >
          <div className="text-center mb-7">
            <div className="w-16 h-16 bg-[#EAE4D9] border border-[#D6CCB9] text-[#2F5D46] rounded-lg flex items-center justify-center mx-auto mb-5">
              {isQuoteConfirmation ? <CheckCircle2 size={32} /> : <CreditCard size={32} />}
            </div>

            <h1 className="font-sans font-semibold text-3xl text-[#232522] tracking-[-0.02em] mb-2">
              {isQuoteConfirmation ? 'Quote request received' : 'Order created successfully'}
            </h1>
            <p className="text-sm font-medium text-[#54524C]">
              {isQuoteConfirmation ? 'Quote Reference:' : 'Order Reference:'}{' '}
              <span className="font-mono font-bold text-[#232522]">{placedOrderId}</span>
            </p>
          </div>

          {isQuoteConfirmation ? (
            <div className="space-y-5 mb-7">
              <div className="bg-[#EAE4D9]/75 border border-[#D6CCB9] p-5 rounded-md text-left space-y-2.5">
                <h2 className="font-sans text-xs font-semibold uppercase text-[#232522] tracking-[0.08em] flex items-center gap-2">
                  <Clock className="text-[#785B32]" size={16} />
                  What Happens Next
                </h2>
                <p className="text-sm text-[#232522] leading-relaxed">
                  <strong>No payment has been charged.</strong> Our Essential Solar engineering and
                  sales team will review your equipment list and reply within{' '}
                  <strong>1 business day</strong> with confirmed pricing, stock availability, and
                  delivery details for{' '}
                  <strong>{submittedSnapshot?.email || formData.email}</strong>.
                </p>
                <p className="text-xs text-[#54524C] leading-relaxed">
                  Need a faster turnaround or want to share roof photos? Message our Kingston team
                  directly on WhatsApp with your reference{' '}
                  <span className="font-mono font-semibold text-[#232522]">{placedOrderId}</span>.
                </p>
              </div>

              {submittedSnapshot && (
                <div className="bg-white border border-[#D6CCB9] rounded-md p-5 text-left space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D6CCB9]">
                    <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[#232522] flex items-center gap-2">
                      <Package size={15} className="text-[#785B32]" />
                      Quote Request Summary
                    </h2>
                    <span className="text-xs font-medium text-[#54524C]">
                      {submittedSnapshot.applicationType} ·{' '}
                      {submittedSnapshot.fulfillmentType === 'pickup'
                        ? 'Store Pickup'
                        : 'Courier Delivery'}
                    </span>
                  </div>

                  <ul className="divide-y divide-[#EAE4D9] text-sm">
                    {submittedSnapshot.items.map((item) => (
                      <li key={item.id} className="py-2.5 flex justify-between items-baseline gap-4">
                        <span className="text-[#232522]">
                          {item.name}{' '}
                          <span className="text-[#54524C] font-medium">× {item.quantity}</span>
                        </span>
                        <span className="font-sans font-semibold text-[#232522] tabular-nums shrink-0">
                          J${(item.price * item.quantity).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-[#D6CCB9] pt-3 space-y-1.5 text-xs text-[#54524C]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-sans font-medium text-[#232522] tabular-nums">
                        J${submittedSnapshot.subtotal.toLocaleString()}
                      </span>
                    </div>
                    {submittedSnapshot.discountAmount > 0 && (
                      <div className="flex justify-between text-[#2F5D46]">
                        <span>Discount ({submittedSnapshot.discountCode})</span>
                        <span className="font-sans font-medium tabular-nums">
                          -J${submittedSnapshot.discountAmount.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>GCT ({submittedSnapshot.gctPercentLabel}%)</span>
                      <span className="font-sans font-medium text-[#232522] tabular-nums">
                        J${submittedSnapshot.gct.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery ({submittedSnapshot.fulfillmentLocation})</span>
                      <span className="font-sans font-medium text-[#232522] tabular-nums">
                        {submittedSnapshot.fulfillmentType === 'pickup'
                          ? 'FREE (Pickup)'
                          : submittedSnapshot.isDeliveryPending
                          ? 'Calculated after quotation'
                          : submittedSnapshot.delivery === 0
                          ? 'FREE'
                          : `J$${submittedSnapshot.delivery.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-[#EAE4D9] text-sm font-semibold text-[#232522]">
                      <span>Estimated Total</span>
                      <span className="font-sans text-lg tabular-nums">
                        J${submittedSnapshot.total.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {submittedSnapshot.projectNotes && (
                    <div className="pt-2 border-t border-[#EAE4D9] text-xs text-[#54524C]">
                      <span className="font-semibold text-[#232522] block mb-0.5">
                        Project Details:
                      </span>
                      <p className="whitespace-pre-line">{submittedSnapshot.projectNotes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="bg-[#EAE4D9]/70 border border-[#D6CCB9] p-6 rounded-md mb-6 text-left space-y-4">
                <h2 className="font-sans text-xs font-semibold uppercase text-[#232522] tracking-[0.08em] flex items-center gap-2">
                  <ShieldCheck className="text-[#785B32]" size={18} />
                  Fygaro Hosted Checkout
                </h2>
                <p className="text-xs text-[#54524C] leading-relaxed">
                  Your order draft has been compiled securely by our server. To complete your
                  payment, launch your hosted Fygaro checkout session below:
                </p>
                <div>
                  <a
                    href={checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="es-btn-primary w-full text-center py-3.5 rounded-md text-sm inline-flex items-center justify-center gap-2"
                  >
                    <span>Launch Secure Fygaro Gateway</span>
                    <ArrowRight size={16} />
                  </a>
                  <span className="block text-[11px] text-[#54524C] text-center mt-2">
                    Merchant Contact: payments@essentialsolar.jm
                  </span>
                </div>
              </div>

              <div className="border border-[#D6CCB9] bg-[#EAE4D9]/70 p-5 rounded-md mb-6 text-left space-y-3">
                <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[#232522]">
                  Developer Webhook Simulator
                </h2>
                <p className="text-xs text-[#54524C] leading-relaxed">
                  Trigger a simulated payment-success webhook to update order status to{' '}
                  <strong className="text-[#232522]">PAID</strong> and adjust Firestore inventory
                  counts.
                </p>
                <button
                  type="button"
                  onClick={triggerSimulatedWebhook}
                  disabled={isSimulatedWebhookLoading}
                  className="es-btn-secondary w-full h-10 text-xs rounded-md cursor-pointer"
                >
                  {isSimulatedWebhookLoading
                    ? 'Processing updates...'
                    : 'Deploy Simulated Webhook Success'}
                </button>
                {webhookMessage && (
                  <p className="p-3 text-xs font-medium bg-[#F7F4ED] border border-[#D6CCB9] text-[#232522] rounded-md">
                    {webhookMessage}
                  </p>
                )}
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={whatsappFollowUpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="es-btn-primary py-3 px-4 rounded-md text-xs sm:text-sm inline-flex items-center justify-center gap-2 text-center"
            >
              <MessageSquare size={15} />
              <span>WhatsApp Sales</span>
            </a>
            <Link
              to={`/account?${new URLSearchParams({
                track: '1',
                ...(placedOrderId ? { ref: placedOrderId } : {}),
                ...(submittedSnapshot?.email || formData.email
                  ? { email: submittedSnapshot?.email || formData.email }
                  : {}),
              }).toString()}`}
              className="es-btn-secondary py-3 px-4 rounded-md text-xs sm:text-sm inline-flex items-center justify-center text-center"
            >
              {isQuoteConfirmation ? 'Track Your Quote' : 'Track Your Order'}
            </Link>
            <Link
              to="/shop"
              className="es-btn-secondary py-3 px-4 rounded-md text-xs sm:text-sm inline-flex items-center justify-center text-center"
            >
              Return to Catalog
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-[#EAE4D9] min-h-screen py-14 text-left">
      <SEO
        title={inventoryManagementEnabled ? 'Secure Checkout' : 'Request a Quote'}
        description="Submit your solar equipment quote request or order with Essential Solar Jamaica."
        canonicalPath="/checkout"
        noindex
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-[#D6CCB9]">
          {inventoryManagementEnabled ? (
            <Lock size={22} className="text-[#785B32]" />
          ) : (
            <FileText size={22} className="text-[#785B32]" />
          )}
          <h1 className="font-sans font-semibold text-3xl md:text-4xl text-[#232522] tracking-[-0.02em]">
            {inventoryManagementEnabled ? 'Secure checkout' : 'Request a Quote'}
          </h1>
        </div>

        {!customerProfile && (
          <div className="surface-dark mb-8 p-5 bg-[#232522] border border-[#F7F4ED]/12 text-[#F7F4ED] rounded-lg flex flex-wrap justify-between items-center gap-4">
            <div>
              <h2 className="font-sans font-semibold text-base text-[#D4C3A6] flex items-center gap-2">
                <Sparkles size={16} /> Save time during checkout
              </h2>
              <p className="text-xs text-[#F7F4ED]/80 mt-1">
                Log in to your Essential Solar Jamaica account to use saved addresses and track
                your quotes and orders.
              </p>
            </div>
            <Link
              to="/account"
              className="bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] font-medium transition-colors px-4 py-2.5 rounded-md text-xs"
            >
              Log In / Register
            </Link>
          </div>
        )}

        {dbLoading ? (
          <div className="flex flex-col items-center justify-center py-16 min-h-[380px]">
            <Loader2 className="animate-spin text-[#232522] mb-4" size={30} />
            <p className="text-xs text-[#54524C] font-medium uppercase tracking-[0.08em]">
              Loading delivery options...
            </p>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-10"
          >
            <div className="lg:col-span-7 space-y-6">
              <section className="bg-[#F7F4ED] p-7 md:p-9 rounded-lg border border-[#D6CCB9]">
                <h2 className="font-sans font-semibold text-xl md:text-2xl text-[#232522] mb-6 flex items-center gap-3 pb-4 border-b border-[#D6CCB9]">
                  <span className="w-8 h-8 bg-[#232522] text-[#B7A486] rounded-md flex items-center justify-center text-sm font-sans font-semibold tabular-nums">
                    1
                  </span>
                  Contact information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="checkout-email" className={labelClass}>
                      Email address *
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      name="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={formData.email}
                      onChange={handleInputChange}
                      className={getFieldClass('email')}
                      placeholder="customer@email.com"
                    />
                    {fieldErrors.email && (
                      <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className={labelClass}>
                      Phone number *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      name="phone"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={getFieldClass('phone')}
                      placeholder="(876) 000-0000"
                    />
                    {fieldErrors.phone && (
                      <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <section className="bg-[#F7F4ED] p-7 md:p-9 rounded-lg border border-[#D6CCB9] space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#D6CCB9] pb-4">
                  <h2 className="font-sans font-semibold text-xl md:text-2xl text-[#232522] flex items-center gap-3">
                    <span className="w-8 h-8 bg-[#232522] text-[#B7A486] rounded-md flex items-center justify-center text-sm font-sans font-semibold tabular-nums">
                      2
                    </span>
                    Fulfillment method
                  </h2>

                  <div className="flex bg-[#EAE4D9] border border-[#D6CCB9] p-1 rounded-md select-none shrink-0">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('shipping')}
                      className={cn(
                        'px-3.5 py-2 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer',
                        fulfillmentType === 'shipping'
                          ? 'bg-[#232522] text-[#F7F4ED]'
                          : 'text-[#54524C] hover:text-[#232522]'
                      )}
                    >
                      <Truck size={14} />
                      Courier Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('pickup')}
                      className={cn(
                        'px-3.5 py-2 rounded text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer',
                        fulfillmentType === 'pickup'
                          ? 'bg-[#232522] text-[#F7F4ED]'
                          : 'text-[#54524C] hover:text-[#232522]'
                      )}
                    >
                      <Building size={14} />
                      Store Pickup
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {fulfillmentType === 'shipping' ? (
                    <motion.div
                      key="shipping-layout"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-5"
                    >
                      {customerProfile &&
                        customerProfile.addresses &&
                        customerProfile.addresses.length > 0 && (
                          <div className="p-4 bg-[#EAE4D9]/70 border border-[#D6CCB9] rounded-md flex flex-col space-y-1.5">
                            <label className="text-[11px] font-medium text-[#54524C] uppercase tracking-[0.08em] block">
                              Choose Saved Address Destination
                            </label>
                            <select
                              onChange={handleSavedAddressSelect}
                              className="w-full bg-white border border-[#C8BFA8] rounded-md p-3 outline-none text-xs font-semibold text-[#232522] cursor-pointer"
                            >
                              <option value="">-- Enter Custom Address --</option>
                              {customerProfile.addresses.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name ? `${a.name} · ` : ''}
                                  {a.street}, {a.parish}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                      <div>
                        <label htmlFor="checkout-name" className={labelClass}>
                          Full name *
                        </label>
                        <input
                          id="checkout-name"
                          type="text"
                          name="fullName"
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className={getFieldClass('fullName')}
                          placeholder="Full name"
                        />
                        {fieldErrors.fullName && (
                          <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="checkout-address" className={labelClass}>
                          Street address *
                        </label>
                        <input
                          id="checkout-address"
                          type="text"
                          name="address"
                          aria-invalid={Boolean(fieldErrors.address)}
                          value={formData.address}
                          onChange={handleInputChange}
                          className={getFieldClass('address')}
                          placeholder="23 Hope Road, Kingston 6"
                        />
                        {fieldErrors.address && (
                          <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                            {fieldErrors.address}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="checkout-city" className={labelClass}>
                            City / town *
                          </label>
                          <input
                            id="checkout-city"
                            type="text"
                            name="city"
                            aria-invalid={Boolean(fieldErrors.city)}
                            value={formData.city}
                            onChange={handleInputChange}
                            className={getFieldClass('city')}
                            placeholder="Kingston 6"
                          />
                          {fieldErrors.city && (
                            <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                              {fieldErrors.city}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="checkout-parish" className={labelClass}>
                            Delivery parish *
                          </label>
                          <select
                            id="checkout-parish"
                            name="parish"
                            aria-invalid={Boolean(fieldErrors.parish)}
                            value={formData.parish}
                            onChange={handleInputChange}
                            className={`${getFieldClass('parish')} cursor-pointer font-medium`}
                          >
                            <option value="">Select your parish...</option>
                            {effectiveRates.map((r) => (
                              <option key={r.id} value={r.name}>
                                {r.name} ({r.rate === 0 ? 'FREE' : `J$${r.rate.toLocaleString()}`})
                              </option>
                            ))}
                          </select>
                          {fieldErrors.parish && (
                            <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                              {fieldErrors.parish}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="p-4 bg-[#EAE4D9]/70 rounded-md border border-[#D6CCB9] flex items-start gap-2.5">
                        <AlertCircle className="text-[#785B32] mt-0.5 shrink-0" size={16} />
                        <div>
                          <div className="font-sans font-semibold text-[#232522] text-xs uppercase tracking-[0.06em]">
                            Fulfillment Estimate
                          </div>
                          {formData.parish ? (
                            <p className="text-xs text-[#54524C] mt-0.5">
                              Estimated delivery to{' '}
                              <strong className="text-[#232522]">
                                {matchedShippingRate?.name || formData.parish}
                              </strong>
                              {matchedShippingRate &&
                                matchedShippingRate.name.toLowerCase() !==
                                  formData.parish.toLowerCase() && (
                                  <span> (named rate applied before general {formData.parish})</span>
                                )}{' '}
                              takes approximately{' '}
                              <strong className="text-[#232522]">
                                {matchedShippingRate?.estimated_days || '2-3 business days'}
                              </strong>
                              {!inventoryManagementEnabled &&
                                '. Final delivery & freight for large systems will be confirmed in your official quotation.'}
                            </p>
                          ) : (
                            <p className="text-xs text-[#54524C] mt-0.5">
                              Select your delivery parish to estimate delivery timing and charges.
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="pickup-layout"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-5"
                    >
                      <div>
                        <label htmlFor="pickup-name" className={labelClass}>
                          Collector full name *
                        </label>
                        <input
                          id="pickup-name"
                          type="text"
                          name="fullName"
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className={getFieldClass('fullName')}
                          placeholder="Your full name"
                        />
                        {fieldErrors.fullName && (
                          <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div id="pickup-locations-group">
                        <label className={labelClass}>Choose pickup location *</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {pickups.map((p) => (
                            <button
                              type="button"
                              key={p.id}
                              onClick={() => {
                                setSelectedPickupId(p.id);
                                if (fieldErrors.pickup) {
                                  setFieldErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.pickup;
                                    return next;
                                  });
                                }
                              }}
                              className={cn(
                                'p-4 rounded-md border flex flex-col text-left transition-colors gap-2 cursor-pointer relative',
                                selectedPickupId === p.id
                                  ? 'border-[#232522] border-2 bg-[#EAE4D9]/70'
                                  : 'border-[#D6CCB9] bg-white hover:border-[#232522]/50'
                              )}
                            >
                              {p.is_default && (
                                <span className="absolute top-3 right-3 bg-[#785B32] text-[#F7F4ED] px-2 py-0.5 rounded text-[9px] font-semibold uppercase tracking-wider">
                                  Default
                                </span>
                              )}
                              <div className="font-semibold text-xs text-[#232522] flex items-center gap-1.5">
                                <Building size={14} className="text-[#785B32]" />
                                {p.name}
                              </div>
                              <p className="text-[#54524C] text-[11px] flex gap-1 items-start">
                                <MapPin size={12} className="mt-0.5 shrink-0 text-[#54524C]" />
                                <span>
                                  {p.address}, {p.parish}
                                </span>
                              </p>
                              <div className="border-t border-[#D6CCB9] pt-2 mt-1 space-y-1 text-[11px] text-[#54524C]">
                                <p className="flex items-center gap-1.5">
                                  <Clock size={11} /> {p.hours}
                                </p>
                                <p className="flex items-center gap-1.5">
                                  <Phone size={11} /> {p.phone}
                                </p>
                              </div>
                            </button>
                          ))}

                          {pickups.length === 0 && (
                            <div className="col-span-full border border-dashed border-[#D6CCB9] rounded-md p-6 text-[#54524C] text-sm text-center">
                              No pickup outlets currently listed.
                            </div>
                          )}
                        </div>
                        {fieldErrors.pickup && (
                          <p role="alert" className="text-xs font-medium text-[#A63A32] mt-1.5">
                            {fieldErrors.pickup}
                          </p>
                        )}
                      </div>

                      <div className="p-4 bg-[#EAE4D9]/70 rounded-md border border-[#D6CCB9] flex items-start gap-2.5">
                        <CheckCircle2 className="text-[#2F5D46] mt-0.5 shrink-0" size={16} />
                        <div>
                          <div className="font-sans font-semibold text-[#232522] text-xs uppercase tracking-[0.06em]">
                            Collect Storefront Order (FREE)
                          </div>
                          <p className="text-xs text-[#54524C] mt-0.5">
                            No delivery charge applies. Collect from 23 Hope Road, Kingston 6 once
                            notified.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              <section className="bg-[#F7F4ED] p-7 md:p-9 rounded-lg border border-[#D6CCB9] space-y-5">
                <h2 className="font-sans font-semibold text-xl md:text-2xl text-[#232522] flex items-center gap-3 pb-4 border-b border-[#D6CCB9]">
                  <span className="w-8 h-8 bg-[#232522] text-[#B7A486] rounded-md flex items-center justify-center text-sm font-sans font-semibold tabular-nums">
                    3
                  </span>
                  {inventoryManagementEnabled ? 'Project & payment details' : 'Project details'}
                </h2>

                <div>
                  <span className={labelClass}>Application type</span>
                  <div className="grid grid-cols-2 gap-3">
                    {(['Residential', 'Commercial'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setApplicationType(type)}
                        className={cn(
                          'py-3 px-4 rounded-md text-xs font-semibold border transition-colors cursor-pointer text-center',
                          applicationType === type
                            ? 'bg-[#232522] border-[#232522] text-[#F7F4ED]'
                            : 'bg-white border-[#C8BFA8] text-[#232522] hover:border-[#232522]'
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-project-notes" className={labelClass}>
                    Project details &amp; notes{' '}
                    <span className="font-normal text-[#54524C]">(optional)</span>
                  </label>
                  <textarea
                    id="checkout-project-notes"
                    rows={3}
                    value={projectNotes}
                    onChange={(e) => setProjectNotes(e.target.value)}
                    placeholder="Share property details, installation needs, roof type, monthly JPS bill, or preferred timeline..."
                    className={`${getFieldClass()} resize-none`}
                  />
                </div>

                {inventoryManagementEnabled ? (
                  <div className="pt-2">
                    <span className={labelClass}>Payment method</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-md border-2 transition-colors text-left cursor-pointer',
                          paymentMethod === 'card'
                            ? 'border-[#232522] bg-[#EAE4D9]/70'
                            : 'border-[#D6CCB9] bg-white hover:border-[#232522]/50'
                        )}
                      >
                        <div
                          className={cn(
                            'p-2.5 rounded-md',
                            paymentMethod === 'card'
                              ? 'bg-[#232522] text-[#B7A486]'
                              : 'bg-[#EAE4D9] text-[#54524C]'
                          )}
                        >
                          <CreditCard size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-[#232522] text-sm">Credit / Debit Card</p>
                          <p className="text-xs text-[#54524C]">Visa, Mastercard, KeyCard</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('transfer')}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-md border-2 transition-colors text-left cursor-pointer',
                          paymentMethod === 'transfer'
                            ? 'border-[#232522] bg-[#EAE4D9]/70'
                            : 'border-[#D6CCB9] bg-white hover:border-[#232522]/50'
                        )}
                      >
                        <div
                          className={cn(
                            'p-2.5 rounded-md',
                            paymentMethod === 'transfer'
                              ? 'bg-[#232522] text-[#B7A486]'
                              : 'bg-[#EAE4D9] text-[#54524C]'
                          )}
                        >
                          <Landmark size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-[#232522] text-sm">Bank Transfer</p>
                          <p className="text-xs text-[#54524C]">NCB, Scotiabank, Sagicor</p>
                        </div>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-[#EAE4D9]/70 border border-[#D6CCB9] rounded-md flex items-start gap-3">
                    <FileText size={18} className="text-[#785B32] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#54524C] leading-relaxed">
                      Online purchasing is currently turned off. Submitting this quote request sends
                      your selected equipment ({cart.reduce((acc, i) => acc + i.quantity, 0)} units)
                      and project details directly to our sales engineers—no payment is charged now.
                    </p>
                  </div>
                )}
              </section>
            </div>

            <div className="lg:col-span-5">
              <div className="surface-dark bg-[#303A42] rounded-lg p-8 md:p-9 text-[#F7F4ED] sticky top-24 border border-[#F7F4ED]/12">
                <h2 className="font-sans font-semibold text-2xl mb-6 pb-4 border-b border-[#F7F4ED]/15 flex items-center justify-between gap-3">
                  <span>
                    {inventoryManagementEnabled ? 'Order Summary' : 'Quote Request Summary'}
                  </span>
                  <span className="text-[10px] font-medium uppercase text-[#D4C3A6] tracking-[0.10em] px-2.5 py-1 bg-[#242C33] border border-[#F7F4ED]/12 rounded shrink-0">
                    {inventoryManagementEnabled ? 'Secure' : 'Quote Request'}
                  </span>
                </h2>

                <div className="space-y-3.5 mb-7 text-sm">
                  <div className="flex justify-between text-[#F7F4ED]/80">
                    <span>Subtotal</span>
                    <span className="font-sans font-semibold tabular-nums text-[#F7F4ED]">
                      J${totalPrice.toLocaleString()}
                    </span>
                  </div>

                  {appliedDiscount && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="flex justify-between text-[#D4C3A6]"
                    >
                      <div className="flex items-center gap-1.5">
                        <Tag size={14} />
                        <span>Discount ({appliedDiscount.code})</span>
                        <button
                          type="button"
                          onClick={removeDiscount}
                          aria-label="Remove discount"
                          className="ml-1 p-0.5 hover:bg-[#F7F4ED]/10 rounded cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <span className="font-sans font-semibold tabular-nums">
                        -J${discountAmount.toLocaleString()}
                      </span>
                    </motion.div>
                  )}

                  <div className="flex justify-between text-[#F7F4ED]/80">
                    <span>GCT ({gctPercentLabel}%)</span>
                    <span className="font-sans font-semibold tabular-nums text-[#F7F4ED]">
                      J${gct.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline gap-4 text-[#F7F4ED]/80">
                    <span>
                      {fulfillmentType === 'pickup' ? 'Store Pickup' : 'Delivery'}
                    </span>
                    <span
                      className={cn(
                        'font-sans font-medium text-right',
                        isDeliveryPending
                          ? 'text-xs text-[#D4C3A6]'
                          : delivery === 0
                          ? 'text-[#D4C3A6] tabular-nums'
                          : 'text-[#F7F4ED] tabular-nums'
                      )}
                    >
                      {fulfillmentType === 'pickup'
                        ? 'FREE'
                        : isDeliveryPending
                        ? inventoryManagementEnabled
                          ? 'Select parish to calculate'
                          : 'Delivery calculated after quotation'
                        : delivery === 0
                        ? 'FREE'
                        : `J$${delivery.toLocaleString()}`}
                    </span>
                  </div>
                </div>

                <div className="mb-6 p-1.5 bg-[#242C33] rounded-md border border-[#F7F4ED]/15 flex gap-2">
                  <input
                    type="text"
                    placeholder="Discount Code"
                    aria-label="Discount Code"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    className="flex-1 bg-transparent border-none outline-none px-3 py-2 font-medium text-[#F7F4ED] placeholder:text-[#F7F4ED]/50 uppercase tracking-wider text-xs"
                  />
                  <button
                    type="button"
                    disabled={isValidatingCode}
                    onClick={handleApplyDiscount}
                    className="bg-[#EAE4D9] text-[#232522] px-4 py-2 rounded font-semibold text-xs hover:bg-[#F7F4ED] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isValidatingCode ? 'Applying...' : 'Apply'}
                  </button>
                </div>
                {discountError && (
                  <p className="text-[#D4C3A6] text-xs font-medium mb-5 -mt-3 ml-1">
                    {discountError}
                  </p>
                )}

                <div className="border-t border-[#F7F4ED]/15 pt-5 mb-7">
                  <div className="flex justify-between items-baseline gap-3">
                    <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#F7F4ED]/75">
                      {inventoryManagementEnabled
                        ? isDeliveryPending
                          ? 'Est. Total (excl. delivery)'
                          : 'Total Charged'
                        : isDeliveryPending
                        ? 'Est. Total (excl. delivery)'
                        : 'Estimated Quote Total'}
                    </span>
                    <span className="font-sans font-semibold text-2xl sm:text-[26px] text-[#F7F4ED] tabular-nums tracking-tight">
                      J${total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {placeError && (
                  <div className="p-3.5 bg-[#A63A32]/25 border border-[#A63A32]/50 text-[#F7F4ED] text-xs font-medium rounded-md mb-5 text-center">
                    {placeError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isPlacing || cart.length === 0}
                  className="w-full py-3.5 rounded-md text-sm font-medium bg-[#F7F4ED] text-[#232522] hover:bg-[#EAE4D9] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mb-6"
                >
                  <span>
                    {isPlacing
                      ? inventoryManagementEnabled
                        ? 'Placing Order...'
                        : 'Sending Quote Request...'
                      : inventoryManagementEnabled
                      ? 'Complete Checkout'
                      : 'Request a Quote'}
                  </span>
                  {!isPlacing && <ArrowRight size={17} />}
                </button>

                <div className="space-y-3 pt-4 border-t border-[#F7F4ED]/15">
                  <div className="flex items-center gap-2.5 text-xs font-medium text-[#F7F4ED]/80">
                    <ShieldCheck size={16} className="text-[#B7A486]" />
                    <span>
                      {inventoryManagementEnabled
                        ? '256-Bit Encrypted Checkout'
                        : 'No Payment Charged Online'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-medium text-[#F7F4ED]/80">
                    <Truck size={16} className="text-[#B7A486]" />
                    <span>
                      {fulfillmentType === 'pickup'
                        ? 'Ready in 1-2 business hours'
                        : formData.parish
                        ? `Delivers to ${formData.parish}`
                        : 'Delivery calculated by parish'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
