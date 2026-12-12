export type Role = "owner" | "tenant";
export type PropertyStatus = "Available" | "Occupied" | "Under Maintenance" | "Draft";
export type PaymentStatus = "Paid" | "Pending" | "Overdue" | "Partially Paid";
export type MaintenanceStatus = "Submitted" | "In Progress" | "Resolved" | "Rejected";
export type MaintenanceCategory =
  | "Plumbing"
  | "Electrical"
  | "Painting"
  | "Cleaning"
  | "Appliance Repair"
  | "Other";
export type Priority = "Low" | "Medium" | "High" | "Urgent";
export type AgreementStatus = "Active" | "Expiring Soon" | "Expired" | "Draft";

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  avatar?: string;
}

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  type: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  rent: number;
  deposit: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  furnishing: "Furnished" | "Semi-Furnished" | "Unfurnished";
  parking: boolean;
  availableFrom: string;
  amenities: string[];
  images: string[];
  status: PropertyStatus;
  tenantId?: string;
  createdAt: string;
}

export interface Tenant {
  id: string;
  ownerId: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  propertyId: string;
  rent: number;
  deposit: number;
  startDate: string;
  durationMonths: number;
}

export interface Payment {
  id: string;
  txnId: string;
  tenantId: string;
  propertyId: string;
  ownerId: string;
  month: string; // YYYY-MM
  amount: number;
  paidAmount: number;
  dueDate: string;
  paidDate?: string;
  method?: "UPI" | "Card" | "Net Banking" | "Cash" | "Bank Transfer";
  status: PaymentStatus;
}

export interface MaintenanceRequest {
  id: string;
  tenantId: string;
  propertyId: string;
  ownerId: string;
  category: MaintenanceCategory;
  title: string;
  description: string;
  images: string[];
  priority: Priority;
  status: MaintenanceStatus;
  createdAt: string;
  responses: { from: Role; text: string; at: string }[];
}

export interface Agreement {
  id: string;
  tenantId: string;
  propertyId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  rent: number;
  deposit: number;
  status: AgreementStatus;
  documentName?: string;
  renewalRequested?: boolean;
}

export interface Message {
  id: string;
  from: string; // user id
  text: string;
  at: string;
}

export interface Conversation {
  id: string;
  ownerId: string;
  tenantUserId: string;
  tenantName: string;
  ownerName: string;
  propertyTitle: string;
  messages: Message[];
  unreadFor: string[]; // user ids with unread
}

export type NotificationType =
  | "Rent Payment Received"
  | "Rent Payment Pending"
  | "Rent Overdue"
  | "New Maintenance Request"
  | "Maintenance Request Updated"
  | "Agreement Expiring"
  | "New Tenant Added"
  | "New Message";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  at: string;
  read: boolean;
}

export interface Inquiry {
  id: string;
  propertyId: string;
  tenantUserId: string;
  message: string;
  at: string;
  status: "Pending Owner Approval";
}

export interface DB {
  users: User[];
  sessionUserId: string | null;
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  maintenance: MaintenanceRequest[];
  agreements: Agreement[];
  conversations: Conversation[];
  notifications: AppNotification[];
  favorites: Record<string, string[]>;
  inquiries: Inquiry[];
}
