import Invoice from "@/models/Invoice";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { buildInvoicePayload, recalculateShopkeeperDue } from "@/lib/invoice-utils";
import { apiError, apiSuccess, getErrorMessage } from "@/lib/utils";
import { invoiceSchema } from "@/validations/invoiceSchema";

export async function GET(request: Request) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const shopkeeper = searchParams.get("shopkeeper");
    const page = Math.max(Number(searchParams.get("page") ?? 1), 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 20), 1), 100);
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");

    const query: Record<string, unknown> = {};
    if (status && status !== "all") query.status = status;
    if (shopkeeper) query.shopkeeper = shopkeeper;
    if (dateFrom || dateTo) {
      query.deliveryDate = {
        ...(dateFrom ? { $gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { $lte: new Date(dateTo) } : {}),
      };
    }

    const [items, total] = await Promise.all([
      Invoice.find(query)
        .populate("shopkeeper")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Invoice.countDocuments(query),
    ]);

    return apiSuccess({
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}

export async function POST(request: Request) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const parsed = invoiceSchema.parse(await request.json());
    const payload = await buildInvoicePayload(parsed);
    const invoice = await Invoice.create(payload);
    await recalculateShopkeeperDue(String(invoice.shopkeeper));
    const populated = await Invoice.findById(invoice._id).populate("shopkeeper").lean();
    return apiSuccess(populated, { status: 201 });
  } catch (error) {
    return apiError(getErrorMessage(error), 400);
  }
}
