
import React, { useState } from 'react';
import { useAppStore } from '../store';
import { PaymentStatus, OrderStatus, PaymentMode, Order } from '../types';

const ClientManager: React.FC = () => {
  const { clientSummaries, addClient, deleteClient, addOrder, orders, deleteOrder, updateOrder } = useAppStore();
  
  // Visibility states
  const [showAddClient, setShowAddClient] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  const today = new Date().toISOString().split('T')[0];

  // Form states
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', companyName: '' });
  const [newOrder, setNewOrder] = useState({ 
    name: '', 
    description: '', 
    receivedDate: today,
    deadline: '',
    deliveryDate: '',
    paymentMode: PaymentMode.UPI,
    totalValue: 0, 
    advancePaid: 0, 
    status: PaymentStatus.PENDING,
    orderStatus: OrderStatus.ACTIVE 
  });

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    addClient(newClient);
    setNewClient({ name: '', email: '', phone: '', companyName: '' });
    setShowAddClient(false);
  };

  const handleAddOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) return;
    addOrder({
      ...newOrder,
      clientId: selectedClientId,
      date: today
    });
    setNewOrder({ 
      name: '', 
      description: '', 
      receivedDate: today,
      deadline: '',
      deliveryDate: '',
      paymentMode: PaymentMode.UPI,
      totalValue: 0, 
      advancePaid: 0, 
      status: PaymentStatus.PENDING, 
      orderStatus: OrderStatus.ACTIVE 
    });
  };

  const handleUpdateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOrder) {
      updateOrder(editingOrder.id, editingOrder);
      setEditingOrder(null);
    }
  };

  const confirmDeleteOrder = () => {
    if (orderToDelete) {
      deleteOrder(orderToDelete);
      setOrderToDelete(null);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Clients & Projects</h1>
        <button 
          onClick={() => setShowAddClient(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors font-medium text-sm shadow-sm"
        >
          + Add New Client
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Client List */}
        <div className="md:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-fit">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 font-semibold text-slate-700">All Clients</div>
          <div className="divide-y divide-slate-100 max-h-[700px] overflow-y-auto">
            {clientSummaries.map(client => (
              <div 
                key={client.id}
                onClick={() => setSelectedClientId(client.id)}
                className={`p-4 cursor-pointer hover:bg-slate-50 transition-colors ${selectedClientId === client.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900">{client.name}</h4>
                    <p className="text-xs text-slate-500">{client.companyName || 'No Company'}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); deleteClient(client.id); }} className="text-slate-400 hover:text-red-600 p-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
                <div className="mt-3 flex justify-between text-xs">
                   <div className="text-slate-600">Outstanding: <span className="font-bold text-rose-600">₹{client.totalRemainingBalance.toLocaleString()}</span></div>
                   <div className="text-slate-500">{client.orderCount} Orders</div>
                </div>
              </div>
            ))}
            {clientSummaries.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm italic">No clients registered.</div>
            )}
          </div>
        </div>

        {/* Selected Client Detail & Order Management */}
        <div className="md:col-span-3">
          {selectedClientId ? (
            <div className="space-y-6">
              {/* Financial Summary */}
              {(() => {
                const summary = clientSummaries.find(s => s.id === selectedClientId);
                if (!summary) return null;
                return (
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">{summary.name}</h2>
                        <p className="text-sm text-slate-500">{summary.email} • {summary.phone}</p>
                      </div>
                      <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
                        {summary.companyName}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Value</p>
                        <p className="text-xl font-bold text-slate-800">₹{summary.totalOrderValue.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-emerald-500 uppercase font-bold tracking-wider">Collected</p>
                        <p className="text-xl font-bold text-emerald-600">₹{summary.totalPaidAmount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-rose-500 uppercase font-bold tracking-wider">Pending</p>
                        <p className="text-xl font-bold text-rose-600">₹{summary.totalRemainingBalance.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                )
              })()}

              {/* Add Order Form (DARK THEME, WHITE FONT) */}
              <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 text-white">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                  New Order Entry
                </h3>
                <form onSubmit={handleAddOrder} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Order Name / ID</label>
                    <input 
                      type="text" placeholder="e.g. Q4 Website Development" 
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={newOrder.name} onChange={e => setNewOrder({...newOrder, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Project Value (₹)</label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newOrder.totalValue || ''} onChange={e => setNewOrder({...newOrder, totalValue: Number(e.target.value)})}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Advance Received (₹)</label>
                    <input 
                      type="number"
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newOrder.advancePaid || ''} onChange={e => setNewOrder({...newOrder, advancePaid: Number(e.target.value)})}
                    />
                  </div>
                  
                  {/* Dates */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Received Date</label>
                    <input 
                      type="date"
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newOrder.receivedDate} onChange={e => setNewOrder({...newOrder, receivedDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Deadline</label>
                    <input 
                      type="date"
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newOrder.deadline} onChange={e => setNewOrder({...newOrder, deadline: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Mode of Payment</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newOrder.paymentMode} onChange={e => setNewOrder({...newOrder, paymentMode: e.target.value as PaymentMode})}
                    >
                      <option value={PaymentMode.UPI}>UPI</option>
                      <option value={PaymentMode.BANK_TRANSFER}>Bank Transfer</option>
                      <option value={PaymentMode.CASH}>Cash</option>
                      <option value={PaymentMode.CARD}>Card</option>
                      <option value={PaymentMode.OTHER}>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Progress Status</label>
                    <select 
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white outline-none focus:ring-2 focus:ring-indigo-500"
                      value={newOrder.orderStatus} onChange={e => setNewOrder({...newOrder, orderStatus: e.target.value as OrderStatus})}
                    >
                      <option value={OrderStatus.ACTIVE}>Active</option>
                      <option value={OrderStatus.PROCESSING}>Processing</option>
                      <option value={OrderStatus.CLOSED}>Closed</option>
                    </select>
                  </div>

                  <button type="submit" className="sm:col-span-2 lg:col-span-4 bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition-all shadow-md active:scale-[0.98] mt-2">
                    Submit New Order Record
                  </button>
                </form>
              </div>

              {/* Order List */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 font-semibold text-slate-700 flex justify-between items-center">
                   <span>Project History</span>
                   <span className="text-xs font-normal text-slate-400">{orders.filter(o => o.clientId === selectedClientId).length} Orders Found</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[1000px]">
                    <thead className="bg-slate-50 border-b text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Order & Dates</th>
                        <th className="px-4 py-3 font-medium">Financials</th>
                        <th className="px-4 py-3 font-medium">Payment Info</th>
                        <th className="px-4 py-3 font-medium">Timeline</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-slate-700">
                      {orders.filter(o => o.clientId === selectedClientId).map(order => (
                        <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">{order.name}</div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Added: {order.date}</div>
                            <div className={`mt-1 text-[10px] font-bold inline-block px-1.5 py-0.5 rounded ${
                                order.orderStatus === OrderStatus.ACTIVE ? 'text-indigo-700 bg-indigo-100' :
                                order.orderStatus === OrderStatus.PROCESSING ? 'text-blue-700 bg-blue-100' :
                                'text-slate-600 bg-slate-200'
                              }`}>
                              {order.orderStatus}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs">Val: <span className="font-semibold">₹{order.totalValue.toLocaleString()}</span></div>
                            <div className="text-xs text-emerald-600">Paid: <span className="font-semibold">₹{order.advancePaid.toLocaleString()}</span></div>
                            <div className={`text-xs font-bold ${order.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                              Bal: ₹{order.balance.toLocaleString()}
                            </div>
                          </td>
                          <td className="px-4 py-3 space-y-1">
                            <div className="text-xs font-medium text-slate-500 uppercase tracking-tighter">Mode: {order.paymentMode}</div>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded block w-fit ${
                                order.status === PaymentStatus.PAID ? 'text-emerald-700 bg-emerald-100' :
                                order.status === PaymentStatus.PARTIALLY_PAID ? 'text-amber-700 bg-amber-100' :
                                'text-rose-700 bg-rose-100'
                              }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 space-y-1">
                            <div className="text-[10px] text-slate-500">Recv: {order.receivedDate || 'N/A'}</div>
                            <div className="text-[10px] text-rose-500 font-bold">Due: {order.deadline || 'No Deadline'}</div>
                            <div className="text-[10px] text-emerald-500">Deliv: {order.deliveryDate || 'Not Delivered'}</div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-1">
                              <button 
                                onClick={() => setEditingOrder(order)}
                                className="text-slate-400 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                              </button>
                              <button 
                                onClick={() => setOrderToDelete(order.id)} 
                                className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {orders.filter(o => o.clientId === selectedClientId).length === 0 && (
                        <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-400 italic">No project history available.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-white border border-dashed border-slate-300 rounded-xl p-16 text-slate-400">
              <div className="bg-slate-50 p-6 rounded-full mb-6">
                <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              </div>
              <p className="font-bold text-slate-600 text-lg">No Client Selected</p>
              <p className="text-sm mt-2 opacity-60 text-center max-w-sm">Choose a client from the left to manage order logs, delivery dates, and payment modes.</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Order Modal (DARK THEME, WHITE FONT) */}
      {editingOrder && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-3xl border border-slate-700 text-white max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              Update Order Details
            </h2>
            <form onSubmit={handleUpdateOrder} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Order Reference</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                  value={editingOrder.name} 
                  onChange={e => setEditingOrder({...editingOrder, name: e.target.value})} 
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Total Project Value (₹)</label>
                <input required type="number" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                  value={editingOrder.totalValue} 
                  onChange={e => setEditingOrder({...editingOrder, totalValue: Number(e.target.value)})} 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Advance Paid (₹)</label>
                <input required type="number" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                  value={editingOrder.advancePaid} 
                  onChange={e => setEditingOrder({...editingOrder, advancePaid: Number(e.target.value)})} 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Received Date</label>
                <input type="date" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingOrder.receivedDate}
                  onChange={e => setEditingOrder({...editingOrder, receivedDate: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Deadline</label>
                <input type="date" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingOrder.deadline}
                  onChange={e => setEditingOrder({...editingOrder, deadline: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Delivery Date</label>
                <input type="date" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingOrder.deliveryDate}
                  onChange={e => setEditingOrder({...editingOrder, deliveryDate: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Payment Mode</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingOrder.paymentMode}
                  onChange={e => setEditingOrder({...editingOrder, paymentMode: e.target.value as PaymentMode})}
                >
                  <option value={PaymentMode.UPI}>UPI</option>
                  <option value={PaymentMode.BANK_TRANSFER}>Bank Transfer</option>
                  <option value={PaymentMode.CASH}>Cash</option>
                  <option value={PaymentMode.CARD}>Card</option>
                  <option value={PaymentMode.OTHER}>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Payment Status</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingOrder.status}
                  onChange={e => setEditingOrder({...editingOrder, status: e.target.value as PaymentStatus})}
                >
                  <option value={PaymentStatus.PENDING}>Pending</option>
                  <option value={PaymentStatus.PARTIALLY_PAID}>Partially Paid</option>
                  <option value={PaymentStatus.PAID}>Paid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Work Phase</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editingOrder.orderStatus}
                  onChange={e => setEditingOrder({...editingOrder, orderStatus: e.target.value as OrderStatus})}
                >
                  <option value={OrderStatus.ACTIVE}>Active</option>
                  <option value={OrderStatus.PROCESSING}>Processing</option>
                  <option value={OrderStatus.CLOSED}>Closed</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex gap-3 pt-4">
                <button type="button" onClick={() => setEditingOrder(null)} className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-600 transition-colors font-bold">Discard</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-bold shadow-lg active:scale-95">Save Final Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (DARK THEME) */}
      {orderToDelete && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
          <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-sm border border-slate-700 text-white text-center">
            <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-500/20">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Confirm Removal?</h2>
            <p className="text-slate-400 text-sm mb-6">Are you sure you want to delete this order? All timelines and delivery data will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setOrderToDelete(null)} className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-300 hover:bg-slate-600 transition-colors font-bold">Cancel</button>
              <button onClick={confirmDeleteOrder} className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors font-bold shadow-lg">Confirm Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Client Modal (DARK THEME, WHITE FONT) */}
      {showAddClient && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700 text-white transform transition-all">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
              Register New Client Profile
            </h2>
            <form onSubmit={handleAddClient} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Client Full Name</label>
                <input required type="text" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Company / Project Brand</label>
                <input type="text" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={newClient.companyName} onChange={e => setNewClient({...newClient, companyName: e.target.value})} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Contact Email</label>
                  <input required type="email" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Contact Phone</label>
                  <input required type="tel" className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} />
                </div>
              </div>
              <div className="flex gap-3 pt-6">
                <button type="button" onClick={() => setShowAddClient(false)} className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors font-bold">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-bold shadow-lg active:scale-95">Register Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientManager;
