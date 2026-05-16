import { z } from "zod";
import User from "@/models/User";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { apiError, apiSuccess, getErrorMessage, sanitizeText } from "@/lib/utils";

const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  businessAddress: z.string().trim().max(300).optional().or(z.literal("")),
  businessPhone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z.email().optional().or(z.literal("")),
  businessLogo: z.string().optional().or(z.literal("")),
});

export async function GET() {
  await connectDB();
  const { session, response } = await requireSession();
  if (response) return response;

  try {
    const user = await User.findById(session.user.id).select("-password").lean();
    if (!user) return apiError("User not found", 404);
    return apiSuccess(user);
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}

export async function PUT(request: Request) {
  await connectDB();
  const { session, response } = await requireSession();
  if (response) return response;

  try {
    const parsed = settingsSchema.parse(await request.json());
    const user = await User.findByIdAndUpdate(
      session.user.id,
      {
        businessName: parsed.businessName,
        businessAddress: sanitizeText(parsed.businessAddress),
        businessPhone: parsed.businessPhone,
        businessLogo: parsed.businessLogo || undefined,
        ...(parsed.email ? { email: parsed.email } : {}),
      },
      { new: true, runValidators: true },
    )
      .select("-password")
      .lean();

    if (!user) return apiError("User not found", 404);
    return apiSuccess(user);
  } catch (error) {
    return apiError(getErrorMessage(error), 400);
  }
}
