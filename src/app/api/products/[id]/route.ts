import Product from "@/models/Product";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { apiError, apiSuccess, getErrorMessage } from "@/lib/utils";
import { productSchema } from "@/validations/productSchema";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const { id } = await params;
    const product = await Product.findById(id).lean();
    if (!product) return apiError("Product not found", 404);
    return apiSuccess(product);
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
    const parsed = productSchema.parse(await request.json());
    const product = await Product.findByIdAndUpdate(id, parsed, {
      new: true,
      runValidators: true,
    }).lean();
    if (!product) return apiError("Product not found", 404);
    return apiSuccess(product);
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
    const product = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true, runValidators: true },
    ).lean();
    if (!product) return apiError("Product not found", 404);
    return apiSuccess(product);
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}
