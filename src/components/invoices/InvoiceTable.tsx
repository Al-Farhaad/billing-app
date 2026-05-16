"use client";

import Link from "next/link";
import { memo } from "react";
import { Eye, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate, statusTone } from "@/lib/utils";
import type { InvoiceDTO, ShopkeeperDTO } from "@/types";

interface InvoiceTableProps {
  invoices: InvoiceDTO[];
  loading?: boolean;
}

function getShopkeeperName(shopkeeper: InvoiceDTO["shopkeeper"]) {
  if (typeof shopkeeper === "string") return "Shopkeeper";
  return `${shopkeeper.shopName} (${shopkeeper.name})`;
}

function InvoiceTableComponent({ invoices, loading = false }: InvoiceTableProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Shopkeeper</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="text-right">Paid</TableHead>
            <TableHead className="text-right">Remaining</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-24 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice._id}>
              <TableCell>
                <div className="flex items-center gap-2 font-semibold text-slate-950">
                  <FileText className="h-4 w-4 text-emerald-600" />
                  {invoice.invoiceNumber}
                </div>
              </TableCell>
              <TableCell>{getShopkeeperName(invoice.shopkeeper)}</TableCell>
              <TableCell>{formatDate(invoice.deliveryDate)}</TableCell>
              <TableCell className="text-right font-medium">{formatCurrency(invoice.totalAmount)}</TableCell>
              <TableCell className="text-right text-emerald-700">{formatCurrency(invoice.amountPaid)}</TableCell>
              <TableCell className="text-right text-rose-700">{formatCurrency(invoice.amountRemaining)}</TableCell>
              <TableCell>
                <Badge className={statusTone(invoice.status)}>{invoice.status}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button asChild type="button" variant="ghost" size="icon" aria-label="View invoice">
                  <Link href={`/invoices/${invoice._id}`}>
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export const InvoiceTable = memo(InvoiceTableComponent);

export function isShopkeeperDTO(value: InvoiceDTO["shopkeeper"]): value is ShopkeeperDTO {
  return typeof value !== "string";
}
