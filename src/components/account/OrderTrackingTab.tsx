import React, { useState, useEffect } from 'react';
import { Search, MapPin, Truck, ShieldAlert, Calendar, CornerDownRight } from 'lucide-react';
import { Order } from '../../types';
import OrderTrackingTimeline from './OrderTrackingTimeline';

interface OrderTrackingTabProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
}

export default function OrderTrackingTab({ orders, onSelectOrder }: OrderTrackingTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Automatically select the latest order as default
  useEffect(() => {
    if (orders && orders.length > 0 && !selectedTrackingOrder) {
      setSelectedTrackingOrder(orders[0]);
    }
  }, [orders, selectedTrackingOrder]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!searchTerm.trim()) {
      setErrorMessage('Please enter an order reference number.');
      return;
    }

    const cleanTerm = searchTerm.toLowerCase().trim().replace('#', '');
    const matched = orders.find(o => o.id.toLowerCase().replace('#', '') === cleanTerm);

    if (matched) {
      setSelectedTrackingOrder(matched);
    } else {
      setErrorMessage(`Order reference "${searchTerm}" was not found in your associated archive.`);
    }
  };

  const getEstimatedArrival = (orderDateStr: string) => {
    try {
      const parts = orderDateStr.split('/');
      let dateObj: Date;
      if (parts.length === 3) {
        dateObj = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
      } else {
        dateObj = new Date(orderDateStr);
      }

      if (isNaN(dateObj.getTime())) {
        return 'Standard delivery en-route (3-5 days)';
      }

      dateObj.setDate(dateObj.getDate() + 3);
      return dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return 'Within 3 delivery business days';
    }
  };

  return (
    <div className="space-y-6 font-sans">

      {/* Informative Header card */}
      <div className="bg-[#F7F4ED] border border-[#D6CCB9] p-5 rounded-lg flex items-start gap-4">
        <div className="p-2.5 rounded-md bg-[#232522] text-[#B7A486] shrink-0">
          <MapPin size={18} />
        </div>
        <div>
          <h4 className="font-sans font-semibold tracking-tight text-base text-[#232522]">Jamaica Courier Tracking</h4>
          <p className="text-xs text-[#54524C] mt-1 leading-relaxed">
            Verify shipment milestones, courier dispatches, and expected parish drop-offs. If an order consists of heavy-duty solar mounts or high-capacity batteries, transit uses coordinated freight delivery.
          </p>
        </div>
      </div>

      {/* Tracker search and selection bar */}
      <div className="bg-[#F7F4ED] rounded-lg border border-[#D6CCB9] p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Order reference Search Form */}
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#54524C]">
              Search by Order Number
            </label>
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="e.g. #REC-17805..."
                className="w-full pl-10 pr-24 py-3 bg-[#EAE4D9]/65 focus:bg-[#F7F4ED] border border-[#D6CCB9] focus:outline-none focus:border-[#232522] rounded-md text-xs font-medium text-[#232522] placeholder:text-[#54524C]/70 transition-colors"
              />
              <div className="absolute left-3.5 top-3.5 text-[#54524C]">
                <Search size={14} />
              </div>
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 bg-[#232522] hover:bg-[#303A42] text-[#F7F4ED] font-semibold text-xs px-4 py-1.5 rounded-md cursor-pointer transition-colors"
              >
                Find
              </button>
            </form>
            {errorMessage && (
              <p className="text-xs text-[#A63A32] font-semibold flex items-center gap-1">
                <ShieldAlert size={13} /> {errorMessage}
              </p>
            )}
          </div>

          {/* Quick Dropdown select */}
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#54524C]">
              Quick Select Active Order
            </label>
            <select
              value={selectedTrackingOrder?.id || ''}
              onChange={(e) => {
                const found = orders.find(o => o.id === e.target.value);
                if (found) {
                  setSelectedTrackingOrder(found);
                  setErrorMessage('');
                }
              }}
              className="w-full p-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522] font-medium cursor-pointer"
            >
              <option value="" disabled>-- Select a transaction --</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} · {o.date} (JMD ${o.total?.toLocaleString()}) - {o.status}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Listing related quick suggestions */}
        {orders.length > 0 && !selectedTrackingOrder && (
          <div className="border-t border-[#D6CCB9] pt-4 flex flex-wrap gap-2 items-center text-xs text-[#54524C] font-medium">
            <span>Suggestions:</span>
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.id}
                onClick={() => setSelectedTrackingOrder(o)}
                className="bg-[#EAE4D9]/65 hover:bg-[#DFD7C8] border border-[#D6CCB9] px-3 py-1 rounded-md cursor-pointer text-xs text-[#232522] font-mono transition-colors"
              >
                {o.id} ({o.status})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Render selected timeline */}
      {selectedTrackingOrder ? (
        <div className="space-y-6">

          {/* Estimated summary box */}
          {selectedTrackingOrder.status !== 'cancelled' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Card 1: Estimated Delivery Date */}
              <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-5 flex items-center gap-4">
                <div className="p-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] text-[#232522] rounded-md">
                  <Calendar size={18} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[#54524C] tracking-[0.08em] block">
                    Estimated Dropoff
                  </span>
                  <p className="text-xs font-semibold text-[#232522] mt-1">
                    {getEstimatedArrival(selectedTrackingOrder.date)}
                  </p>
                </div>
              </div>

              {/* Card 2: Fulfillment Dispatch Parish */}
              <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-5 flex items-center gap-4">
                <div className="p-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] text-[#785B32] rounded-md">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[#54524C] tracking-[0.08em] block">
                    Destination
                  </span>
                  <p className="text-xs font-semibold text-[#232522] mt-1">
                    {selectedTrackingOrder.fulfillmentLocation || 'Designated Parish Outlet, Jamaica'}
                  </p>
                </div>
              </div>

              {/* Card 3: Active Carrier services */}
              <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-5 flex items-center gap-4">
                <div className="p-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] text-[#232522] rounded-md">
                  <Truck size={18} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[#54524C] tracking-[0.08em] block">
                    Transport Carrier
                  </span>
                  <p className="text-xs font-semibold text-[#232522] mt-1">
                    Islandwide Solar Logistics
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* Core Timeline Component */}
          <OrderTrackingTimeline order={selectedTrackingOrder} />

          {/* Quick link button to go back to detail view */}
          <div className="flex justify-start">
            <button
              onClick={() => onSelectOrder(selectedTrackingOrder)}
              className="text-xs font-semibold text-[#785B32] hover:text-[#232522] underline underline-offset-2 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <CornerDownRight size={13} /> View full receipt invoice details for {selectedTrackingOrder.id}
            </button>
          </div>

        </div>
      ) : (
        <div className="bg-[#F7F4ED] text-center py-16 rounded-lg border border-[#D6CCB9]">
          <Search size={28} className="mx-auto text-[#54524C]" />
          <h4 className="font-sans font-semibold tracking-tight text-base text-[#232522] mt-3">
            Select order or enter tracking ID
          </h4>
          <p className="text-xs text-[#54524C] mt-1 max-w-sm mx-auto">
            Retrieve tracking updates above from your order archive.
          </p>
        </div>
      )}

    </div>
  );
}
