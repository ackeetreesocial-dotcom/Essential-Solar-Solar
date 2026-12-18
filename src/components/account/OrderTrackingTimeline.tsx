import React, { useState } from 'react';
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  ShieldCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Inbox
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';

interface OrderTrackingTimelineProps {
  order: Order;
}

interface TrackingMilestone {
  key: string;
  label: string;
  title: string;
  shortDesc: string;
  icon: React.ComponentType<any>;
  details: {
    statusText: string;
    locationText: string;
    timeOffset: string;
  };
}

export default function OrderTrackingTimeline({ order }: OrderTrackingTimelineProps) {
  const [showLogs, setShowLogs] = useState(false);

  const isQuote =
    order.orderType === 'quotation' ||
    String(order.id || '').toUpperCase().startsWith('ESQ-');
  const currentStatus = order.status?.toLowerCase() as OrderStatus;

  let activeStepIndex = 0;

  if (order.paymentStatus === 'paid' || currentStatus === 'payment_confirmed' || currentStatus === 'picked' || currentStatus === 'packed') {
    activeStepIndex = 1;
  }
  if (currentStatus === 'ready_for_pickup' || currentStatus === 'ready_for_delivery') {
    activeStepIndex = 2;
  }
  if (currentStatus === 'completed') {
    activeStepIndex = 3;
  }
  if (currentStatus === 'cancelled') {
    activeStepIndex = -1;
  }

  const milestones: TrackingMilestone[] = isQuote
    ? [
        {
          key: 'requested',
          label: 'Quote Requested',
          title: 'Quote Request Received',
          shortDesc: 'No payment charged · review queued',
          icon: Inbox,
          details: {
            statusText:
              'Your quote request has been logged with our Kingston engineering and sales team. Expect a response within 1 business day.',
            locationText: 'Essential Solar Sales Desk, Kingston 6',
            timeOffset: 'Logged',
          },
        },
        {
          key: 'reviewing',
          label: 'Under Review',
          title: 'Pricing & Stock Confirmation',
          shortDesc: 'Confirming equipment & delivery cost',
          icon: Package,
          details: {
            statusText:
              'Our team is confirming stock availability, parish delivery fees, and system compatibility.',
            locationText: 'Essential Solar Fulfillment Center, Kingston 6',
            timeOffset: 'In Review',
          },
        },
        {
          key: 'sent',
          label: 'Quote Sent',
          title: 'Formal Quotation Issued',
          shortDesc: 'Finalized quote sent to your email',
          icon: Truck,
          details: {
            statusText:
              'Your finalized quotation has been prepared and sent to your email with confirmation instructions.',
            locationText: order.fulfillmentLocation || 'Customer Email',
            timeOffset: 'Issued',
          },
        },
        {
          key: 'approved',
          label: 'Confirmed',
          title: 'Quote Approved & Scheduled',
          shortDesc: 'Ready for pickup, delivery, or install',
          icon: MapPin,
          details: {
            statusText:
              'Your quotation has been approved and moved into active fulfillment or installation scheduling.',
            locationText: order.fulfillmentLocation || 'Customer Designated Parish',
            timeOffset: 'Confirmed',
          },
        },
      ]
    : [
        {
          key: 'placed',
          label: 'Order Placed',
          title: 'Order Received',
          shortDesc: 'Payment secured & routing initiated',
          icon: Inbox,
          details: {
            statusText: 'Your order was logged in the central inventory dispatch database.',
            locationText: 'Central Server, Kingston, Jamaica',
            timeOffset: '08:30 AM',
          },
        },
        {
          key: 'processing',
          label: 'In Processing',
          title: 'Quality & Packing Check',
          shortDesc: 'Equipment inspected, securely boxed',
          icon: Package,
          details: {
            statusText:
              'Logistics crew completed integrity check on active converters & brackets.',
            locationText: 'Essential Solar Fulfillment Center, Kingston 6',
            timeOffset: '11:15 AM',
          },
        },
        {
          key: 'shipped',
          label: 'On the Way',
          title: 'In Transit via Courier',
          shortDesc: 'Outward transit across highway routes',
          icon: Truck,
          details: {
            statusText: 'Package signed off and dispatched by regional delivery operator.',
            locationText: 'North-Coast Highway Route Carrier',
            timeOffset: '02:45 PM',
          },
        },
        {
          key: 'delivered',
          label: 'Delivered',
          title: 'Arrived at Destination',
          shortDesc: 'Package received & signed',
          icon: MapPin,
          details: {
            statusText: 'Delivery package dropped off. Handover certified by signature.',
            locationText: order.fulfillmentLocation || 'Customer Designated Parish',
            timeOffset: '04:10 PM',
          },
        },
      ];

  const trackingLogsList = isQuote
    ? [
        {
          time: 'Confirmed',
          date: order.date,
          title: 'Quotation Approved',
          desc: `Quotation finalized and scheduled for ${order.customerName}.`,
          step: 3,
        },
        {
          time: 'Issued',
          date: order.date,
          title: 'Formal Quotation Sent',
          desc: `Confirmed pricing and delivery terms sent to ${order.customerEmail}.`,
          step: 2,
        },
        {
          time: 'In Review',
          date: order.date,
          title: 'Engineering & Stock Review Started',
          desc: 'Sales team verifying equipment specifications and warehouse availability.',
          step: 1,
        },
        {
          time: 'Received',
          date: order.date,
          title: 'Quote Request Submitted',
          desc: `Quote request ${order.id} submitted with no payment taken.`,
          step: 0,
        },
      ]
    : [
        {
          time: '04:10 PM',
          date: order.date,
          title: 'Delivered Successfully',
          desc: `Signature acquired at destination. Marked as settled. Delivery finalized to: ${order.customerName}`,
          step: 3,
        },
        {
          time: '01:30 PM',
          date: order.date,
          title: 'Out for Local Delivery Route',
          desc: 'Courier parcel scanned at local parish delivery locker & loaded into shipping van.',
          step: 2,
        },
        {
          time: '09:45 AM',
          date: order.date,
          title: 'Shipped from Regional Hub',
          desc: 'In-transit manifest issued. Box packed with protective cushioning and certified safe.',
          step: 2,
        },
        {
          time: '08:15 AM',
          date: order.date,
          title: 'Package Quality Inspection Approved',
          desc: 'Industrial quality scan passed. All components matching strict solar standard specs.',
          step: 1,
        },
        {
          time: '07:30 AM',
          date: order.date,
          title: 'Payment Gateway Authentication Verified',
          desc: `${order.paymentStatus?.toUpperCase() || 'PAID'} authorization cleared. Invoice generated. Reference: ${order.receiptNumber || 'REC-' + order.id.replace('#', '')}`,
          step: 1,
        },
        {
          time: '07:15 AM',
          date: order.date,
          title: 'Order Submitted',
          desc: 'Order requested by customer portal. Pending inventory allocation queue.',
          step: 0,
        },
      ];

  const currentLogs = trackingLogsList.filter(log => log.step <= activeStepIndex);

  return (
    <div className="bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] p-6 relative overflow-hidden">

      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6CCB9] pb-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#EAE4D9]/65 border border-[#D6CCB9] text-[#232522] rounded-md">
            {isQuote ? <Inbox size={18} /> : <Truck size={18} />}
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase text-[#785B32] tracking-[0.1em]">
              {isQuote ? 'Essential Solar Sales Desk' : 'Jamaica Logistics Hub'}
            </span>
            <h4 className="font-sans font-semibold tracking-tight text-[#232522] text-base">
              {isQuote ? 'Quote Request Status' : 'Order Status Tracking'}
            </h4>
          </div>
        </div>

        {/* Status indicator badges */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-semibold text-[#54524C] bg-[#EAE4D9]/65 border border-[#D6CCB9] px-3 py-1 rounded-md">
            Ref: {order.id}
          </span>
          {order.status === 'cancelled' ? (
            <span className="text-xs font-semibold bg-[#A63A32]/10 text-[#A63A32] px-3 py-1 rounded-md border border-[#A63A32]/30">
              Cancelled
            </span>
          ) : activeStepIndex === 3 ? (
            <span className="text-xs font-semibold bg-[#2F5D46]/10 text-[#2F5D46] px-3 py-1 rounded-md border border-[#2F5D46]/30 flex items-center gap-1">
              <CheckCircle2 size={12} className="text-[#2F5D46]" /> Complete
            </span>
          ) : (
            <span className="text-xs font-semibold bg-[#232522] text-[#B7A486] px-3 py-1 rounded-md">
              In Progress
            </span>
          )}
        </div>
      </div>

      {order.status === 'cancelled' ? (
        <div className="bg-[#A63A32]/10 border border-[#A63A32]/30 rounded-lg p-5 flex items-start gap-3">
          <div>
            <h5 className="font-semibold text-[#A63A32] text-xs uppercase tracking-wider">
              {isQuote ? 'This quote request was cancelled' : 'This order was cancelled'}
            </h5>
            <p className="text-xs text-[#8B2E27] mt-1 leading-relaxed">
              {isQuote ? (
                <>This quote request has been closed. Contact our Kingston team if you would like to reopen or revise it.</>
              ) : (
                <>Fulfillment processing halted. The total value of <strong className="font-sans font-semibold tabular-nums">JMD ${order.total?.toLocaleString()}</strong> has been credited back.</>
              )}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">

          {/* Graphical Pipeline Progress Track */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-3 relative">

            {/* Visual connector line back-track on md+ */}
            <div className="absolute top-[28px] left-[12.5%] right-[12.5%] h-1 bg-[#D6CCB9] hidden md:block rounded-full z-0" />

            {/* Active filled connector line progress on md+ */}
            {activeStepIndex > 0 && (
              <div
                className="absolute top-[28px] left-[12.5%] h-1 bg-[#232522] hidden md:block rounded-full z-0 transition-all duration-700"
                style={{
                  width: activeStepIndex >= 3 ? '75%' : activeStepIndex === 2 ? '50%' : '25%'
                }}
              />
            )}

            {milestones.map((milestone, idx) => {
              const isPast = idx < activeStepIndex;
              const isCurrent = idx === activeStepIndex;
              const isActive = idx <= activeStepIndex;
              const MilestoneIcon = milestone.icon;

              return (
                <div key={milestone.key} className="flex md:flex-col items-start md:items-center gap-4 text-left md:text-center relative z-10">
                  {/* Step bubble */}
                  <div
                    className={`w-14 h-14 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isCurrent
                        ? 'bg-[#232522] border-[#232522] text-[#B7A486]'
                        : isPast
                        ? 'bg-[#232522] border-[#232522] text-[#F7F4ED]'
                        : 'bg-[#F7F4ED] border-[#D6CCB9] text-[#54524C]/50'
                    }`}
                  >
                    <MilestoneIcon size={20} />
                  </div>

                  {/* Text details labels */}
                  <div className="md:mt-1.5">
                    <div className="flex items-center gap-1.5 md:justify-center">
                      <span className={`text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded ${
                        isCurrent
                          ? 'bg-[#785B32] text-[#F7F4ED]'
                          : isPast
                          ? 'bg-[#EAE4D9]/65 text-[#232522] border border-[#D6CCB9]'
                          : 'bg-[#EAE4D9]/65 text-[#54524C]'
                      }`}>
                        Stage {idx + 1}
                      </span>
                    </div>
                    <span className={`block text-xs font-semibold mt-1.5 ${
                      isActive ? 'text-[#232522]' : 'text-[#54524C]'
                    }`}>
                      {milestone.label}
                    </span>
                    <span className="block text-[11px] text-[#54524C] mt-0.5 max-w-[155px] leading-snug">
                      {milestone.shortDesc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Current Active Step Box Callout */}
          {activeStepIndex >= 0 && activeStepIndex <= 3 && (
            <div className="bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-lg p-5 mt-4">
              <span className="text-[10px] uppercase font-mono font-semibold text-[#785B32] tracking-[0.1em] block mb-1">
                Current Active Milestone
              </span>
              <h5 className="font-sans font-semibold tracking-tight text-[#232522] text-sm flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#785B32]" />
                {milestones[activeStepIndex].title}
              </h5>
              <p className="text-xs text-[#54524C] mt-2 leading-relaxed">
                {milestones[activeStepIndex].details.statusText}
              </p>

              <div className="mt-4 pt-4 border-t border-[#D6CCB9] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] font-mono">
                <div>
                  <span className="text-[#54524C] block pb-0.5 uppercase tracking-wider text-[10px]">Location:</span>
                  <span className="text-[#232522] font-semibold">
                    {milestones[activeStepIndex].details.locationText}
                  </span>
                </div>
                <div>
                  <span className="text-[#54524C] block pb-0.5 uppercase tracking-wider text-[10px]">Scanned Time:</span>
                  <span className="text-[#232522] font-semibold">
                    {order.date} · {milestones[activeStepIndex].details.timeOffset}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Detailed Audit Logs Collapse */}
          <div className="border-t border-[#D6CCB9] pt-4 mt-6">
            <button
              onClick={() => setShowLogs(!showLogs)}
              className="w-full flex items-center justify-between text-xs font-semibold text-[#232522] hover:text-[#785B32] transition-colors cursor-pointer py-2 px-2 hover:bg-[#EAE4D9]/65 rounded-md"
            >
              <span className="flex items-center gap-2">
                <Clock size={14} className="text-[#785B32]" />
                Detailed Action History Logs ({currentLogs.length})
              </span>
              {showLogs ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showLogs && (
              <div className="mt-4 space-y-4 pl-3 border-l-2 border-[#D6CCB9] relative">
                {currentLogs.map((log, index) => (
                  <div key={index} className="relative pl-4">
                    <div className="absolute -left-[18px] top-[4px] w-2.5 h-2.5 rounded-full bg-[#232522] border-2 border-[#F7F4ED] ring-2 ring-[#B7A486]/60" />

                    <div className="text-[11px] text-[#54524C] font-mono font-semibold">
                      {log.date} · {log.time}
                    </div>
                    <div className="text-xs font-semibold text-[#232522] mt-0.5">
                      {log.title}
                    </div>
                    <div className="text-xs text-[#54524C] mt-0.5 leading-relaxed">
                      {log.desc}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Support prompt */}
          <div className="flex items-center gap-2.5 text-xs text-[#54524C] bg-[#EAE4D9]/65 rounded-md p-3.5 border border-[#D6CCB9]">
            <HelpCircle size={15} className="text-[#232522] shrink-0" />
            <span>Need hardware assembly manuals or dispatch route updates? Contact our Kingston 6 hub directly.</span>
          </div>

        </div>
      )}

    </div>
  );
}
