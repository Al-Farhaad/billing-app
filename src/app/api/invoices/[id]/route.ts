import Invoice from "@/models/Invoice";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { buildInvoicePayload, recalculateShopkeeperDue } from "@/lib/invoice-utils";
import { apiError, apiSuccess, getErrorMessage } from "@/lib/utils";
import { invoicePaymentSchema, invoiceSchema } from "@/validations/invoiceSchema";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { id } = await params;
    const invoice = await Invoice.findById(id)
      .populate("shopkeeper")
      .populate("items.product")
      .lean();

    if (!invoice) return apiError("Invoice not found", 404);
    return apiSuccess(invoice);
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}

export async function PUT(request: Request, { params }: Params) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { id } = await params;
    const body = await request.json();
    const existing = await Invoice.findById(id);
    if (!existing) return apiError("Invoice not found", 404);

    if ("items" in body) {
      const parsed = invoiceSchema.parse(body);
      const payload = await buildInvoicePayload(parsed);
      const oldShopkeeper = String(existing.shopkeeper);
      existing.set(payload);
      await existing.save();
      await recalculateShopkeeperDue(oldShopkeeper);
      await recalculateShopkeeperDue(String(existing.shopkeeper));
    } else {
      const parsed = invoicePaymentSchema.parse(body);
      existing.amountPaid = parsed.amountPaid;
      await existing.save();
      await recalculateShopkeeperDue(String(existing.shopkeeper));
    }

    const invoice = await Invoice.findById(id).populate("shopkeeper").populate("items.product").lean();
    return apiSuccess(invoice);
  } catch (error) {
    return apiError(getErrorMessage(error), 400);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { id } = await params;
    const invoice = await Invoice.findByIdAndDelete(id).lean();
    if (!invoice) return apiError("Invoice not found", 404);
    await recalculateShopkeeperDue(String(invoice.shopkeeper));
    return apiSuccess({ deleted: true });
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}
