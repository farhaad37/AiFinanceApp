
export enum PaymentStatus {
  PAID = 'Paid',
  PARTIALLY_PAID = 'Partially Paid',
  PENDING = 'Pending'
}

export enum OrderStatus {
  ACTIVE = 'Active',
  PROCESSING = 'Processing',
  CLOSED = 'Closed'
}

export enum PaymentMode {
  CASH = 'Cash',
  BANK_TRANSFER = 'Bank Transfer',
  UPI = 'UPI',
  CARD = 'Card',
  OTHER = 'Other'
}

export interface Order {
  id: string;
  clientId: string;
  name: string;
  description: string;
  date: string; // The creation date
  receivedDate: string;
  deadline: string;
  deliveryDate: string;
  paymentMode: PaymentMode;
  totalValue: number;
  advancePaid: number;
  balance: number; // auto-calculated
  status: PaymentStatus;
  orderStatus: OrderStatus;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  companyName?: string;
}

export interface ClientSummary extends Client {
  totalOrderValue: number;
  totalPaidAmount: number;
  totalRemainingBalance: number;
  orderCount: number;
}

export interface AppState {
  clients: Client[];
  orders: Order[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
