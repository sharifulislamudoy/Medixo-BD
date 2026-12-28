// CheckoutPage.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { LimitRow } from '@/lib/order-limit';
import { useCart } from '@/contexts/CartContext';
import Image from 'next/image';
import { isExternalImage } from "@/lib/image-src";
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '@/lib/session-client';
import toast from 'react-hot-toast';
import DeliveryPicker, { deliveryText, type DeliveryChoice, type DeliveryInfo } from '@/components/DeliveryPicker';

type Preview = {
  subtotal: number;
  orderOffer: { percent: number; amount: number; personal: boolean } | null;
  /** subtotal − order offer (older servers do not send it) */
  afterOrderOffer?: number;
  /** personal offer, taken on what is left after the order offer */
  personalOffer?: { percent: number; amount: number; on: number } | null;
  monthlyOffer: { percent: number; amount: number } | null;
  extraDiscount: number;
  discount: number;
  afterDiscount: number;
  round: number;
  total: number;
  nextOffer: { percent: number; addMore: number } | null;
  /** the order limit of each product, with what the shop already ordered for the chosen delivery */
  limits?: LimitRow[];
};
const tk = (n: number) => `৳${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Order summary: bag total → order offer → personal offer (on what is left) → other discounts → after discount → round → total */
function Summary({ subtotal, p }: { subtotal: number; p: Preview | null }) {
  const row = 'flex justify-between gap-3';
  return (
    <div className="space-y-2 text-sm">
      <div className={row}>
        <span className="text-gray-600">Items subtotal</span>
        <span className="font-medium text-gray-800">{tk(p?.subtotal ?? subtotal)}</span>
      </div>
      {!p ? (
        <div className="h-16 animate-pulse rounded bg-gray-100" />
      ) : (
        <>
          {p.orderOffer && (
            <div className={row}>
              <span className="text-gray-600">{p.orderOffer.personal ? 'Your special offer' : 'Order discount'} ({p.orderOffer.percent}%)</span>
              <span className="font-medium text-emerald-700">− {tk(p.orderOffer.amount)}</span>
            </div>
          )}
          {p.personalOffer && (
            <>
              {p.orderOffer && (
                <div className={row}>
                  <span className="text-gray-500">After order discount</span>
                  <span className="text-gray-700">{tk(p.afterOrderOffer ?? p.personalOffer.on)}</span>
                </div>
              )}
              <div className={row}>
                <span className="text-gray-600">Your special offer ({p.personalOffer.percent}%{p.orderOffer ? ' of what is left' : ''})</span>
                <span className="font-medium text-emerald-700">− {tk(p.personalOffer.amount)}</span>
              </div>
            </>
          )}
          {p.monthlyOffer && (
            <div className={row}>
              <span className="text-gray-600">Monthly offer ({p.monthlyOffer.percent}%)</span>
              <span className="font-medium text-emerald-700">− {tk(p.monthlyOffer.amount)}</span>
            </div>
          )}
          {p.extraDiscount > 0 && (
            <div className={row}>
              <span className="text-gray-600">Extra discount on products</span>
              <span className="font-medium text-emerald-700">− {tk(p.extraDiscount)}</span>
            </div>
          )}
          {p.discount > 0 && (
            <div className={`${row} border-t border-gray-200 pt-2`}>
              <span className="text-gray-600">After discount</span>
              <span className="font-medium text-gray-800">{tk(p.afterDiscount)}</span>
            </div>
          )}
          {p.round !== 0 && (
            <div className={row}>
              <span className="text-gray-600">Round</span>
              <span className="font-medium text-gray-800">
                {p.round > 0 ? '+ ' : '− '}
                {tk(Math.abs(p.round))}
              </span>
            </div>
          )}
          <div className={`${row} border-t border-gray-300 pt-2 text-base font-bold`}>
            <span className="text-gray-800">Total</span>
            <span className="text-[#0F9D8F]">{tk(p.total)}</span>
          </div>
          {p.discount > 0 && <p className="text-xs font-medium text-emerald-700">You save {tk(p.discount)} on this order.</p>}
          {p.nextOffer && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Add {tk(p.nextOffer.addMore)} more to get {p.nextOffer.percent}% off this order.
            </p>
          )}
          <p className="text-[11px] leading-snug text-gray-400">Free delivery. Your other orders for the same delivery are added together when we pack them, so the discount can only stay the same or grow.</p>
        </>
      )}
    </div>
  );
}

interface SiteSettings {
  dailyCutoffHour: number;
  dailyCutoffMinute: number;
  minFirstOrderAmount: number;
  orderOffStart: string | null; // ISO date
  orderOffEnd: string | null;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart, updateQuantity, removeItem, setLimits } = useCart();
  const { data: session, status } = useSession();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderDetails, setOrderDetails] = useState<{
    invoiceNo: string;
    deliveryCode: string | null;
    delivery: string;
  } | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [showOffModal, setShowOffModal] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [limitsTry, setLimitsTry] = useState(0);
  const [delivery, setDelivery] = useState<DeliveryInfo | null>(null);
  const [choice, setChoice] = useState<DeliveryChoice | null>(null);

  // address, days and slots; the first day is chosen, Morning / Evening is left to the shop
  const loadDelivery = () =>
    fetch('/api/me/checkout/delivery', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: DeliveryInfo) => {
        setDelivery(d);
        setChoice((c) => {
          const day = d.days.find((x) => x.day === c?.day);
          if (!day) return d.days[0] ? { day: d.days[0].day, slot: null } : null;
          return { day: day.day, slot: c!.slot && day.slots.includes(c!.slot) ? c!.slot : null };
        });
      })
      .catch(() => toast.error('Could not load delivery times. Please refresh the page.'));
  useEffect(() => {
    void loadDelivery();
  }, []);

  // what the shop will pay: discounts, personal offers and rounding, from the server (same rules as the invoice)
  const bagKey = items.map((i) => `${i.id}:${i.quantity}`).join(',');
  useEffect(() => {
    if (!items.length) return;
    const c = new AbortController();
    fetch('/api/me/checkout/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: items.map((i) => ({ id: i.id, quantity: i.quantity })), ...(choice?.slot ? { deliveryDay: choice.day, deliverySlot: choice.slot } : {}) }),
      signal: c.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Preview | null) => {
        if (!d) return;
        setPreview(d);
        setLimits(d.limits ?? []);
      })
      .catch(() => {});
    return () => c.abort();
  }, [bagKey, choice?.day, choice?.slot, limitsTry]); // eslint-disable-line react-hooks/exhaustive-deps

  // products above their limit for the chosen delivery
  const over = items.flatMap((i) => {
    const l = preview?.limits?.find((x) => x.productId === i.id);
    return l && i.quantity > l.allowed ? [{ ...l, quantity: i.quantity }] : [];
  });
  const fixQuantities = () => over.forEach((l) => (l.allowed ? updateQuantity(l.productId, l.allowed) : removeItem(l.productId)));

  // Fetch site settings on mount
  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(() => toast.error('Could not load settings'));
  }, []);

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  // Determine if orders are currently off
  useEffect(() => {
    if (!settings?.orderOffStart || !settings?.orderOffEnd) return;
    const now = new Date();
    const start = new Date(settings.orderOffStart);
    const end = new Date(settings.orderOffEnd);
    setShowOffModal(now >= start && now <= end);
  }, [settings]);

  const handlePlaceOrder = async () => {
    if (over.length) {
      toast.error('Some products are above their maximum per delivery');
      document.getElementById('over-limit')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!choice?.slot) {
      toast.error('Choose Morning or Evening delivery');
      document.getElementById('delivery')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const chosen = { day: choice.day, slot: choice.slot };
    setIsPlacingOrder(true);
    try {
      const orderItems = items.map(item => ({
        id: item.id,
        quantity: item.quantity,
      }));

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: orderItems, totalPrice, deliveryDay: chosen.day, deliverySlot: chosen.slot }),
      });

      const data = await res.json();

      if (!res.ok) {
        // the time passed while the page was open: show what is left
        if (data.code === 'DELIVERY_SLOT') void loadDelivery();
        // a limit or another order changed while the page was open: load the limits again
        if (data.code === 'ORDER_LIMIT') setLimitsTry((n) => n + 1);
        throw new Error(data.error || 'Failed to place order');
      }

      clearCart();
      setOrderDetails({
        invoiceNo: data.invoiceNo,
        deliveryCode: data.deliveryCode,
        delivery: deliveryText(chosen),
      });
      setShowSuccessModal(true);
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    router.push('/history');
  };

  // (an order just placed empties the bag: keep the page, so its confirmation shows)
  if (items.length === 0 && !showSuccessModal) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Your cart is empty</h1>
        <Link
          href="/products"
          className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white font-medium rounded-lg hover:opacity-90"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 mb-20">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 md:mb-6">Checkout</h1>

      {/* Mobile Order Summary – without the Place Order button */}
      <div className="block md:hidden mb-6">
        <div className="bg-white rounded-xl shadow-md p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Order Summary</h2>
          <Summary subtotal={totalPrice} p={preview} />
          {/* Place Order button removed from here – now fixed at the bottom */}
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid md:grid-cols-3 gap-8">
        <div className="min-w-0 space-y-6 md:col-span-2">
          <DeliveryPicker info={delivery} value={choice} onChange={setChoice} />
          {over.length > 0 && (
            <div id="over-limit" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-semibold">Above the maximum for one delivery</p>
              <ul className="mt-2 space-y-1">
                {over.map((l) => (
                  <li key={l.productId}>
                    {l.name}: maximum {l.limit}
                    {l.already > 0 && `, you already ordered ${l.already} for this delivery`}. In your bag: {l.quantity}.
                  </li>
                ))}
              </ul>
              <button onClick={fixQuantities} className="mt-3 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700">
                {over.some((l) => !l.allowed) ? 'Lower or remove these items' : 'Lower to the maximum'}
              </button>
            </div>
          )}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Items in your order</h2>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="relative w-16 h-16 flex-shrink-0">
                    <Image src={item.image} unoptimized={isExternalImage(item.image)} alt={item.name} fill className="object-contain rounded" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-[#0F9D8F]">৳{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden md:block md:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Summary</h2>
            <Summary subtotal={totalPrice} p={preview} />
            <div className="mb-5" />
            <button
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder || showOffModal}
              className="w-full py-3 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white font-medium rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Place Order button (mobile only, right above bottom nav) */}
      {!showOffModal && (
        <div className="fixed bottom-16 left-0 right-0 p-4 bg-white/95 backdrop-blur-sm border-t border-gray-200 z-40 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <button
            onClick={handlePlaceOrder}
            disabled={isPlacingOrder || showOffModal}
            className="w-full py-3 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white font-medium rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      )}

      {/* Orders Off Modal */}
      <AnimatePresence>
        {showOffModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-8 z-50 max-w-md w-full text-center"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Orders Temporarily Closed</h2>
              <p className="text-gray-600 mb-2">Sorry, we are not accepting orders right now.</p>
              {settings?.orderOffEnd && (
                <p className="text-sm text-gray-500">
                  Please come back after{' '}
                  {new Date(settings.orderOffEnd).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                </p>
              )}
              <button
                onClick={() => setShowOffModal(false)}
                className="mt-6 px-6 py-2 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white rounded-lg"
              >
                OK
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Success Modal (unchanged) */}
      <AnimatePresence>
        {showSuccessModal && orderDetails && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={closeSuccessModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-6 z-50 max-w-md w-full"
            >
              <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">Order Placed Successfully!</h2>
              <div className="space-y-3 text-gray-700">
                <p><span className="font-semibold">Invoice No:</span> {orderDetails.invoiceNo}</p>
                <p><span className="font-semibold">Delivery Code:</span> {orderDetails.deliveryCode || '—'}</p>
                <p><span className="font-semibold">Delivery:</span> {orderDetails.delivery}</p>
              </div>
              <div className="mt-6 flex justify-center">
                <button
                  onClick={closeSuccessModal}
                  className="px-6 py-2 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white rounded-lg"
                >
                  View Order History
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
