import { z } from "zod";

export const shopkeeperSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  shopName: z.string().trim().min(2, "Shop name is required").max(120),
  phone: z.string().trim().min(7, "Phone is required").max(30),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  email: z.email("Invalid email").optional().or(z.literal("")),
});

export type ShopkeeperInput = z.infer<typeof shopkeeperSchema>;
