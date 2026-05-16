import { z } from "zod";

export const invoiceItemSchema = z.object({
  product: z.string().min(1, "Product is required"),
  quantity: z.coerce.number().min(0.01, "Quantity must be greater than zero"),
  unitPrice: z.coerce.number().min(0, "Unit price cannot be negative"),
});

export const invoiceSchema = z.object({
  shopkeeper: z.string().min(1, "Shopkeeper is required"),
  items: z.array(invoiceItemSchema).min(1, "Add at least one product"),
  discount: z.coerce.number().min(0).default(0),
  amountPaid: z.coerce.number().min(0).default(0),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  deliveryDate: z.coerce.date(),
});

export const invoicePaymentSchema = z.object({
  amountPaid: z.coerce.number().min(0),
});

export type InvoiceInput = z.infer<typeof invoiceSchema>;
export type InvoicePaymentInput = z.infer<typeof invoicePaymentSchema>;
