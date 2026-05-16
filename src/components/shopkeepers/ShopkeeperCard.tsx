import Link from "next/link";
import { ArrowUpRight, Phone, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { ShopkeeperDTO } from "@/types";

export function ShopkeeperCard({
  shopkeeper,
  onEdit,
  onDelete,
}: {
  shopkeeper: ShopkeeperDTO;
  onEdit: (shopkeeper: ShopkeeperDTO) => void;
  onDelete: (shopkeeper: ShopkeeperDTO) => void;
}) {
  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-950">{shopkeeper.shopName}</h3>
              <p className="text-sm text-slate-500">{shopkeeper.name}</p>
            </div>
          </div>
          <p className="text-right text-sm font-semibold text-rose-700">{formatCurrency(shopkeeper.totalDue)}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Phone className="h-4 w-4 text-slate-400" />
          {shopkeeper.phone}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/shopkeepers/${shopkeeper._id}`}>
              History
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(shopkeeper)}>
            Edit
          </Button>
          <Button type="button" variant="ghost" size="sm" className="text-rose-600" onClick={() => onDelete(shopkeeper)}>
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
