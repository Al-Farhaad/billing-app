import Invoice from "@/models/Invoice";
import Shopkeeper from "@/models/Shopkeeper";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { apiError, apiSuccess, getErrorMessage, sanitizeText } from "@/lib/utils";
import { shopkeeperSchema } from "@/validations/shopkeeperSchema";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { id } = await params;
    const [shopkeeper, invoices] = await Promise.all([
      Shopkeeper.findById(id).lean(),
      Invoice.find({ shopkeeper: id }).sort({ createdAt: -1 }).limit(50).lean(),
    ]);

    if (!shopkeeper) return apiError("Shopkeeper not found", 404);
    return apiSuccess({ shopkeeper, invoices });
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
    const parsed = shopkeeperSchema.parse(await request.json());
    const shopkeeper = await Shopkeeper.findByIdAndUpdate(
      id,
      {
        ...parsed,
        address: sanitizeText(parsed.address),
        email: parsed.email || undefined,
      },
      { new: true, runValidators: true },
    ).lean();

    if (!shopkeeper) return apiError("Shopkeeper not found", 404);
    return apiSuccess(shopkeeper);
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
    const invoiceCount = await Invoice.countDocuments({ shopkeeper: id });
    if (invoiceCount > 0) {
      return apiError("Shopkeeper has invoices and cannot be deleted", 409);
    }

    const deleted = await Shopkeeper.findByIdAndDelete(id).lean();
    if (!deleted) return apiError("Shopkeeper not found", 404);
    return apiSuccess({ deleted: true });
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}
