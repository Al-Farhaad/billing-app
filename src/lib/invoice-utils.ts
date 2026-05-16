import { Types } from "mongoose";
import Invoice from "@/models/Invoice";
import Product from "@/models/Product";
import Shopkeeper from "@/models/Shopkeeper";
import { sanitizeText } from "@/lib/utils";
import type { InvoiceInput } from "@/validations/invoiceSchema";

export async function buildInvoicePayload(input: InvoiceInput) {
  const productIds = input.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true }).lean();
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  const items = input.items.map((item) => {
    const product = productMap.get(item.product);
    if (!product) {
      throw new Error("One or more products are inactive or missing");
    }

    return {
      product: new Types.ObjectId(item.product),
      productName: product.name,
      productBrand: product.brand ?? "",
      productSize: product.size ?? "",
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.quantity * item.unitPrice,
    };
  });

  return {
    shopkeeper: new Types.ObjectId(input.shopkeeper),
    items,
    discount: input.discount,
    amountPaid: input.amountPaid,
    notes: sanitizeText(input.notes),
    deliveryDate: input.deliveryDate,
  };
}

export async function recalculateShopkeeperDue(shopkeeperId: string) {
  const result = await Invoice.aggregate<{ totalDue: number }>([
    { $match: { shopkeeper: new Types.ObjectId(shopkeeperId) } },
    { $group: { _id: "$shopkeeper", totalDue: { $sum: "$amountRemaining" } } },
  ]);

  await Shopkeeper.findByIdAndUpdate(shopkeeperId, {
    totalDue: result[0]?.totalDue ?? 0,
  });
}
