import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(120),
  brand: z.string().trim().max(100).optional().or(z.literal("")),
  category: z.enum(["milk", "yoghurt", "ghee", "butter", "other"]),
  customCategory: z.string().trim().max(80).optional().or(z.literal("")),
  size: z.string().trim().max(80).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Price must be positive"),
  unit: z.string().trim().min(1).max(40).default("packet"),
  stock: z.coerce.number().min(0).default(0),
  isActive: z.boolean().optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
