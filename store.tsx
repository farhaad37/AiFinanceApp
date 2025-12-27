
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Client, Order, PaymentStatus, OrderStatus, PaymentMode, ClientSummary, AppState } from './types';

interface AppContextType {
  clients: Client[];
  orders: Order[];
  clientSummaries: ClientSummary[];
  totalRevenue: number;
  totalPending: number;
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  addOrder: (order: Omit<Order, 'id' | 'balance'>) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialClients: Client[] = [
  { id: 'c1', name: 'John Doe', email: 'john@example.com', phone: '9876543210', companyName: 'Doe Enterprises' },
  { id: 'c2', name: 'Jane Smith', email: 'jane@smith.io', phone: '1234567890', companyName: 'Smith Design' },
];

const today = new Date().toISOString().split('T')[0];

const initialOrders: Order[] = [
  { 
    id: 'o1', 
    clientId: 'c1', 
    name: 'Website Redesign', 
    description: 'Modernizing corporate site', 
    date: '2024-03-01', 
    receivedDate: '2024-03-01',
    deadline: '2024-04-15',
    deliveryDate: '',
    paymentMode: PaymentMode.BANK_TRANSFER,
    totalValue: 50000, 
    advancePaid: 20000, 
    balance: 30000, 
    status: PaymentStatus.PARTIALLY_PAID, 
    orderStatus: OrderStatus.ACTIVE 
  },
  { 
    id: 'o2', 
    clientId: 'c1', 
    name: 'SEO Optimization', 
    description: 'Monthly retainer', 
    date: '2024-03-15', 
    receivedDate: '2024-03-15',
    deadline: '2024-03-31',
    deliveryDate: '2024-03-30',
    paymentMode: PaymentMode.UPI,
    totalValue: 15000, 
    advancePaid: 15000, 
    balance: 0, 
    status: PaymentStatus.PAID, 
    orderStatus: OrderStatus.PROCESSING 
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  const clientSummaries: ClientSummary[] = useMemo(() => {
    return clients.map(client => {
      const clientOrders = orders.filter(o => o.clientId === client.id);
      const totalOrderValue = clientOrders.reduce((acc, curr) => acc + curr.totalValue, 0);
      const totalPaidAmount = clientOrders.reduce((acc, curr) => acc + curr.advancePaid, 0);
      return {
        ...client,
        totalOrderValue,
        totalPaidAmount,
        totalRemainingBalance: totalOrderValue - totalPaidAmount,
        orderCount: clientOrders.length
      };
    });
  }, [clients, orders]);

  const totalRevenue = useMemo(() => orders.reduce((acc, curr) => acc + curr.totalValue, 0), [orders]);
  const totalPending = useMemo(() => orders.reduce((acc, curr) => acc + curr.balance, 0), [orders]);

  const addClient = (newClient: Omit<Client, 'id'>) => {
    const client: Client = { ...newClient, id: Math.random().toString(36).substr(2, 9) };
    setClients(prev => [...prev, client]);
  };

  const updateClient = (id: string, updated: Partial<Client>) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
    setOrders(prev => prev.filter(o => o.clientId !== id));
  };

  const addOrder = (newOrder: Omit<Order, 'id' | 'balance'>) => {
    const balance = newOrder.totalValue - newOrder.advancePaid;
    const order: Order = { ...newOrder, id: Math.random().toString(36).substr(2, 9), balance };
    setOrders(prev => [...prev, order]);
  };

  const updateOrder = (id: string, updated: Partial<Order>) => {
    setOrders(prev => prev.map(o => {
      if (o.id === id) {
        const merged = { ...o, ...updated };
        const balance = (merged.totalValue ?? 0) - (merged.advancePaid ?? 0);
        return { ...merged, balance };
      }
      return o;
    }));
  };

  const deleteOrder = (id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  return (
    <AppContext.Provider value={{ 
      clients, orders, clientSummaries, totalRevenue, totalPending, 
      addClient, updateClient, deleteClient, 
      addOrder, updateOrder, deleteOrder 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppStore must be used within AppProvider");
  return context;
};
