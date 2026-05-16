import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { apiError, apiSuccess, getErrorMessage, sanitizeText } from "@/lib/utils";
import Shopkeeper from "@/models/Shopkeeper";
import { shopkeeperSchema } from "@/validations/shopkeeperSchema";

export async function GET(request: Request) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const page = Math.max(Number(searchParams.get("page") ?? 1), 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 50), 1), 100);
    const query = search
      ? {
          $or: [
            { name: new RegExp(search, "i") },
            { shopName: new RegExp(search, "i") },
            { phone: new RegExp(search, "i") },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      Shopkeeper.find(query)
        .sort({ name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Shopkeeper.countDocuments(query),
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
    const parsed = shopkeeperSchema.parse(await request.json());
    const shopkeeper = await Shopkeeper.create({
      ...parsed,
      address: sanitizeText(parsed.address),
      email: parsed.email || undefined,
    });
    return apiSuccess(shopkeeper, { status: 201 });
  } catch (error) {
    return apiError(getErrorMessage(error), 400);
  }
}
