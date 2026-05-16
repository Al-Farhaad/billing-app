import Product from "@/models/Product";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { apiError, apiSuccess, getErrorMessage } from "@/lib/utils";
import { productSchema } from "@/validations/productSchema";

export async function GET(request: Request) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";
    const category = searchParams.get("category");
    const page = Math.max(Number(searchParams.get("page") ?? 1), 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 100), 1), 200);

    const query: Record<string, unknown> = {};
    if (!includeInactive) query.isActive = true;
    if (category && category !== "all") query.category = category;

    const [items, total] = await Promise.all([
      Product.find(query)
        .sort({ category: 1, name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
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
    const parsed = productSchema.parse(await request.json());
    const product = await Product.create(parsed);
    return apiSuccess(product, { status: 201 });
  } catch (error) {
    return apiError(getErrorMessage(error), 400);
  }
}
