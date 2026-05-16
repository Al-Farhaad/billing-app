export type UserRole = "admin" | "staff";
export type ProductCategory = "milk" | "yoghurt" | "ghee" | "butter" | "other";
export type InvoiceStatus = "unpaid" | "partial" | "paid";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessName?: string;
  businessAddress?: string;
  businessPhone?: string;
  businessLogo?: string;
}

export interface ShopkeeperDTO {
  _id: string;
  name: string;
  shopName: string;
  phone: string;
  address?: string;
  email?: string;
  totalDue: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  brand?: string;
  category: ProductCategory;
  customCategory?: string;
  size?: string;
  price: number;
  unit: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItemDTO {
  _id?: string;
  product: string | ProductDTO;
  productName: string;
  productBrand?: string;
  productSize?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface InvoiceDTO {
  _id: string;
  invoiceNumber: string;
  shopkeeper: string | ShopkeeperDTO;
  items: InvoiceItemDTO[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  amountPaid: number;
  amountRemaining: number;
  status: InvoiceStatus;
  notes?: string;
  deliveryDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalShopkeepers: number;
  totalProducts: number;
  totalInvoices: number;
  totalRevenue: number;
  totalPaid: number;
  totalPending: number;
  recentInvoices: InvoiceDTO[];
  topShopkeepersByDue: ShopkeeperDTO[];
}
