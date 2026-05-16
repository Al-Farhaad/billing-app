import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate, statusTone } from "@/lib/utils";
import type { InvoiceDTO } from "@/types";

export function InvoiceCard({ invoice }: { invoice: InvoiceDTO }) {
  const shopkeeper = typeof invoice.shopkeeper === "string" ? null : invoice.shopkeeper;

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-slate-950">{invoice.invoiceNumber}</p>
            <p className="text-sm text-slate-500">{shopkeeper?.shopName ?? "Shopkeeper"}</p>
          </div>
          <Badge className={statusTone(invoice.status)}>{invoice.status}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-slate-500">Date</p>
            <p className="font-medium">{formatDate(invoice.deliveryDate)}</p>
          </div>
          <div>
            <p className="text-slate-500">Remaining</p>
            <p className="font-semibold text-rose-700">{formatCurrency(invoice.amountRemaining)}</p>
          </div>
        </div>
        <Button asChild variant="outline" className="w-full">
          <Link href={`/invoices/${invoice._id}`}>
            View Invoice
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
