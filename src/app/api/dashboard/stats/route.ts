import Invoice from "@/models/Invoice";
import Product from "@/models/Product";
import Shopkeeper from "@/models/Shopkeeper";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/api-auth";
import { apiError, apiSuccess, getErrorMessage } from "@/lib/utils";

export async function GET() {
  await connectDB();
  const { response } = await requireSession();
  if (response) return response;

  try {
    const [
      totalShopkeepers,
      totalProducts,
      totalInvoices,
      totals,
      recentInvoices,
      topShopkeepersByDue,
    ] = await Promise.all([
      Shopkeeper.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Invoice.countDocuments(),
      Invoice.aggregate<{ totalRevenue: number; totalPaid: number; totalPending: number }>([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
            totalPaid: { $sum: "$amountPaid" },
            totalPending: { $sum: "$amountRemaining" },
          },
        },
      ]),
      Invoice.find().populate("shopkeeper").sort({ createdAt: -1 }).limit(10).lean(),
      Shopkeeper.find({ totalDue: { $gt: 0 } }).sort({ totalDue: -1 }).limit(5).lean(),
    ]);

    return apiSuccess({
      totalShopkeepers,
      totalProducts,
      totalInvoices,
      totalRevenue: totals[0]?.totalRevenue ?? 0,
      totalPaid: totals[0]?.totalPaid ?? 0,
      totalPending: totals[0]?.totalPending ?? 0,
      recentInvoices,
      topShopkeepersByDue,
    });
  } catch (error) {
    return apiError(getErrorMessage(error));
  }
}
