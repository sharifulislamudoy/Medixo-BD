'use client';

import { limitNote } from '@/lib/order-limit';
import { useSession } from '@/lib/session-client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { isExternalImage } from "@/lib/image-src";
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import MonthSummary from '@/components/MonthSummary';
import MoneyStatement from '@/components/MoneyStatement';
import type { MyDues } from '@/lib/account-stats';
import { useCart } from '@/contexts/CartContext';
import { RotateCcw } from 'lucide-react';

interface OrderSummary {
  id: string;
  invoiceNo: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  /** why it was cancelled or changed, e.g. "Duplicate order" */
  statusNote?: string | null;
}

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  returnedQuantity: number;
  missingQuantity: number;
  shortQuantity?: number;
  faultReturnQuantity?: number;
  product: {
    name: string;
    image: string;
    /** most boxes for one delivery */
    orderLimit?: number;
  };
}

interface OrderDetails {
  id: string;
  invoiceNo: string;
  orderDate: string;
  deliveryDate: string;
  /** empty on orders placed before slots existed */
  deliverySlot?: 'MORNING' | 'EVENING' | null;
  customerName: string;
  customerShopName?: string;
  customerAddress: string;
  customerPhone: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  totalAmount: number;
  originalTotal?: number | null;
  discountAmount?: number;
  statusNote?: string | null;
  items: OrderItem[];
}

export default function HistoryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [dues, setDues] = useState<MyDues | null>(null);
  const { addMany } = useCart();
  const [againId, setAgainId] = useState<string | null>(null);

  // Order again: the same items at today's prices (items no longer sold are skipped)
  const orderAgain = async (orderId: string) => {
    setAgainId(orderId);
    try {
      const r = await fetch(`/api/me/reorder/orders/${orderId}`, { cache: 'no-store' });
      if (!r.ok) throw new Error();
      const o: { items: { productId: string; name: string; image: string; price: number; orderLimit?: number; available: boolean; qty: number }[] } = await r.json();
      const ok = o.items.filter((i) => i.available);
      if (!ok.length) return toast.error('None of these items can be ordered now');
      addMany(ok.map((i) => ({ product: { id: i.productId, name: i.name, image: i.image, sellPrice: i.price, orderLimit: i.orderLimit }, quantity: i.qty })));
      const skipped = o.items.length - ok.length;
      if (skipped) toast(`${skipped} item(s) are not available now and were skipped`);
    } catch {
      toast.error('Could not load this order');
    } finally {
      setAgainId(null);
    }
  };
  const [loading, setLoading] = useState(true);

  // Details modal state
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editItems, setEditItems] = useState<
    { productId: string; name: string; image: string; quantity: number; price: number; limit?: number }[]
  >([]);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
    if (status === 'authenticated') {
      fetchOrders();
    }
  }, [status, router]);

  const fetchOrders = async () => {
    fetch('/api/me/dues', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setDues(d))
      .catch(() => {});
    try {
      const res = await fetch('/api/orders/history');
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderClick = async (orderId: string) => {
    setSelectedOrderId(orderId);
    setModalOpen(true);
    setLoadingDetails(true);

    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      if (res.ok) {
        setOrderDetails(data.order);
      } else {
        console.error(data.error);
      }
    } catch (error) {
      console.error('Failed to fetch order details', error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedOrderId(null);
    setOrderDetails(null);
  };

  // Cancel order
  const handleCancelOrder = async () => {
    if (!orderDetails || orderDetails.status !== 'PENDING') return;

    toast(
      (t) => (
        <span>
          Are you sure you want to cancel this order?
          <div className="flex gap-2 mt-2">
            <button
              onClick={async () => {
                toast.dismiss(t.id);
                setLoadingDetails(true);
                try {
                  const res = await fetch(`/api/orders/${orderDetails.id}`, {
                    method: 'PATCH',
                  });
                  if (res.ok) {
                    toast.success('Order cancelled successfully');
                    closeModal();
                    fetchOrders();
                  } else {
                    const data = await res.json();
                    toast.error(data.error || 'Failed to cancel order');
                  }
                } catch (error) {
                  toast.error('An error occurred');
                } finally {
                  setLoadingDetails(false);
                }
              }}
              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Yes, cancel
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              No
            </button>
          </div>
        </span>
      ),
      { duration: 10000 }
    );
  };

  // Open edit modal
  const handleEditClick = () => {
    if (!orderDetails) return;
    const items = orderDetails.items.map((item) => ({
      productId: item.productId,
      name: item.product.name,
      image: item.product.image,
      quantity: item.quantity,
      price: item.price,
      limit: item.product.orderLimit,
    }));
    setEditItems(items);
    setEditModalOpen(true);
  };

  // Adjust quantity in edit modal
  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity < 0) return;
    setEditItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Save edited order
  const handleSaveEdit = async () => {
    if (!orderDetails) return;
    const updatedItems = editItems
      .filter((item) => item.quantity > 0)
      .map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

    if (updatedItems.length === 0) {
      toast.error('Order must have at least one item');
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/orders/${orderDetails.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: updatedItems }),
      });
      if (res.ok) {
        toast.success('Order updated successfully');
        setEditModalOpen(false);
        closeModal();
        fetchOrders();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to update order');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 pb-28 md:pb-8">
      <h1 className="text-3xl font-bold mb-6 text-black">Order history</h1>
      <MonthSummary dues={dues} />
      {/* every delivered invoice and payment (who took it, for which order), with the balance after each */}
      <details className="mb-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
        <summary className="cursor-pointer select-none font-semibold text-gray-800">My statement (all invoices and payments)</summary>
        <div className="mt-3">
          <MoneyStatement url="/api/me/dues/ledger" />
        </div>
      </details>
      <h2 className="text-2xl font-bold mb-4 text-black">All orders</h2>
      {orders.length === 0 ? (
        <p className="text-gray-600">No orders yet.</p>
      ) : (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {orders.map((order) => (
            <div
              key={order.id}
              onClick={() => handleOrderClick(order.id)}
              className="border rounded-lg p-4 shadow hover:shadow-md cursor-pointer transition bg-white"
            >
              <h2 className="font-semibold text-black">Invoice: {order.invoiceNo}</h2>
              <p className="text-sm text-gray-600">
                Date: {new Date(order.orderDate).toLocaleDateString()}
              </p>
              <p className="text-lg font-bold text-[#0F9D8F]">৳{order.totalAmount.toFixed(2)}</p>
              <p
                className={`text-sm mt-2 ${
                  order.status === 'PENDING'
                    ? 'text-yellow-600'
                    : order.status === 'PROCESSING'
                    ? 'text-blue-600'
                    : order.status === 'DELIVERED'
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}
              >
                {order.status}
              </p>
              {order.statusNote && (
                <p className={`mt-1 text-xs font-medium leading-snug ${order.status === 'CANCELLED' ? 'text-red-700' : 'text-amber-700'}`}>{order.statusNote}</p>
              )}
              {(() => {
                const d = dues?.orders.find((x) => x.id === order.id);
                return d ? (
                  <p className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    Due ৳{d.due.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </p>
                ) : null;
              })()}
              {order.status !== 'CANCELLED' && order.status !== 'RETURNED' && (
                <button
                  type="button"
                  disabled={againId === order.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    orderAgain(order.id);
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#0F9D8F] py-1.5 text-sm font-medium text-[#0F9D8F] hover:bg-[#0F9D8F]/10 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" /> {againId === order.id ? 'Adding…' : 'Order again'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      <AnimatePresence>
        {modalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-6 z-50 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Order Details</h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {loadingDetails ? (
                <div className="text-center py-8 text-black">Loading details...</div>
              ) : orderDetails ? (
                <div>
                  {/* Order info */}
                  <div className="border-b pb-4 mb-4">
                    <p><span className="font-semibold text-black">Invoice:</span> <span className='text-gray-600'>{orderDetails.invoiceNo}</span></p>
                    <p><span className="font-semibold text-black">Order Date:</span> <span className='text-gray-600'>{new Date(orderDetails.orderDate).toLocaleString()}</span></p>
                    <p><span className="font-semibold text-black">Delivery Date:</span> <span className='text-gray-600'>{new Date(orderDetails.deliveryDate).toLocaleDateString()}{orderDetails.deliverySlot ? ` · ${orderDetails.deliverySlot === 'MORNING' ? 'Morning' : 'Evening'}` : ''}</span></p>
                    <p><span className="font-semibold text-black">Status:</span> 
                      <span className={`ml-2 ${
                        orderDetails.status === 'PENDING' ? 'text-yellow-600' :
                        orderDetails.status === 'PROCESSING' ? 'text-blue-600' :
                        orderDetails.status === 'DELIVERED' ? 'text-green-600' :
                        'text-red-600'
                      }`}>{orderDetails.status}</span>
                    </p>
                    {orderDetails.statusNote && (
                      <p className={`mt-1 rounded-md px-2 py-1 text-sm font-medium ${orderDetails.status === 'CANCELLED' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>
                        {orderDetails.statusNote}
                      </p>
                    )}
                    <p><span className="font-semibold text-black">Payment:</span> <span className='text-gray-600'>{orderDetails.paymentMethod} ({orderDetails.paymentStatus})</span></p>
                  </div>

                  {/* Items */}
                  <h3 className="font-semibold text-black text-lg mb-2">Items</h3>
                  <div className="space-y-3">
                    {orderDetails.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative w-12 h-12 flex-shrink-0">
                          <Image
                            src={item.product.image} unoptimized={isExternalImage(item.product.image)}
                            alt={item.product.name}
                            fill
                            className="object-contain rounded"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">{item.product.name}</p>
                          <p className="text-sm text-gray-500">
                            Qty: {item.quantity}
                            {!!item.shortQuantity && (
                              <span className="text-orange-600"> (Not available: {item.shortQuantity})</span>
                            )}
                            {item.returnedQuantity + (item.faultReturnQuantity || 0) > 0 && (
                              <span className="text-red-600"> (Returned: {item.returnedQuantity + (item.faultReturnQuantity || 0)})</span>
                            )}
                            {item.missingQuantity > 0 && (
                              <span className="text-purple-600"> (Missing: {item.missingQuantity})</span>
                            )}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#0F9D8F]">
                            ৳{((Math.round(item.price * 100) * item.quantity) / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals: worked out on the server (the same numbers the delivery man collects) */}
                  {(() => {
                    const ordered = orderDetails.originalTotal ?? orderDetails.totalAmount;
                    const offer = orderDetails.discountAmount ?? 0;
                    const takenOut = ordered - offer - orderDetails.totalAmount;
                    return (
                      <div className="border-t mt-4 pt-4 space-y-1">
                        <div className="flex justify-between text-gray-700">
                          <span>Ordered</span>
                          <span>৳{ordered.toFixed(2)}</span>
                        </div>
                        {takenOut > 0.004 && (
                          <div className="flex justify-between text-red-600">
                            <span>Not available / missing / returned</span>
                            <span>- ৳{takenOut.toFixed(2)}</span>
                          </div>
                        )}
                        {offer > 0 && (
                          <div className="flex justify-between text-green-700">
                            <span>Offer</span>
                            <span>- ৳{offer.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-lg pt-2">
                          <span className="text-gray-700">Net Payable</span>
                          <span className="text-[#0F9D8F]">৳{orderDetails.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Action Buttons for PENDING orders */}
                  {orderDetails.status === 'PENDING' && (
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={handleEditClick}
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                      >
                        Edit Order
                      </button>
                      <button
                        onClick={handleCancelOrder}
                        className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition"
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-red-500">Failed to load order details.</p>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Edit Order Modal */}
      <AnimatePresence>
        {editModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setEditModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-6 z-50 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Edit Order</h2>
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <p className="text-sm text-gray-500 mb-4">Adjust quantities (set to 0 to remove).</p>

              <div className="space-y-4">
                {editItems.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="relative w-12 h-12 flex-shrink-0">
                      <Image
                        src={item.image} unoptimized={isExternalImage(item.image)}
                        alt={item.name}
                        fill
                        className="object-contain rounded"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-500">Price: ৳{item.price}{item.limit ? ` · ${limitNote(item.limit)}` : ""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        –
                      </button>
                      <span className="w-12 text-center text-black">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={!!item.limit && item.quantity >= item.limit}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t mt-6 pt-4 flex justify-between font-bold text-lg">
                <span className='text-black'>New Total</span>
                <span className="text-[#0F9D8F]">
                  ৳{editItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  className="flex-1 bg-[#0F9D8F] text-white py-2 rounded-lg hover:bg-[#0c7d72] transition disabled:opacity-50"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
