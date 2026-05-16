"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { Download, Edit, Printer, Trash2, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { downloadInvoicePDF } from "@/components/invoices/InvoicePDF";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_BUSINESS } from "@/lib/constants";
import { formatCurrency, formatDate, statusTone } from "@/lib/utils";
import type { ApiResponse, InvoiceDTO, ShopkeeperDTO } from "@/types";

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<InvoiceDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const response = await axios.get<ApiResponse<InvoiceDTO>>(`/api/invoices/${params.id}`);
        if (!response.data.success || !response.data.data) throw new Error(response.data.error ?? "Failed");
        setInvoice(response.data.data);
        setPaymentAmount(String(response.data.data.amountPaid));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to load invoice");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [params.id]);

  async function updatePayment(amount: number) {
    if (!invoice) return;
    try {
      const response = await axios.put<ApiResponse<InvoiceDTO>>(`/api/invoices/${invoice._id}`, {
        amountPaid: amount,
      });
      if (!response.data.success || !response.data.data) throw new Error(response.data.error ?? "Failed");
      setInvoice(response.data.data);
      setPaymentOpen(false);
      toast.success("Payment updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update payment");
    }
  }

  async function deleteInvoice() {
    if (!invoice) return;
    try {
      await axios.delete(`/api/invoices/${invoice._id}`);
      toast.success("Invoice deleted");
      router.push("/invoices");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete invoice");
    }
  }

  const shopkeeper = invoice && typeof invoice.shopkeeper !== "string" ? invoice.shopkeeper : null;

  return (
    <div className="space-y-6">
      <Header
        title={invoice?.invoiceNumber ?? "Invoice"}
        breadcrumb="Invoice detail, payment, print, and PDF"
        actions={
          invoice ? (
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => downloadInvoicePDF(invoice)}>
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
              <Button type="button" variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button type="button" variant="outline" onClick={() => setPaymentOpen(true)}>
                <WalletCards className="h-4 w-4" />
                Record Payment
              </Button>
              <Button type="button" variant="outline" onClick={() => toast.info("Edit invoice form can be extended from the new invoice workflow.")}>
                <Edit className="h-4 w-4" />
                Edit
              </Button>
              <Button type="button" variant="destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          ) : null
        }
      />

      {loading || !invoice ? (
        <Card>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-56 w-full" />
          </CardContent>
        </Card>
      ) : (
        <InvoiceView invoice={invoice} shopkeeper={shopkeeper} />
      )}

      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent className="w-[min(92vw,28rem)]">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>Update the total amount paid for this invoice.</DialogDescription>
          </DialogHeader>
          <DialogBody className="grid gap-2">
            <Label htmlFor="paymentAmount">Amount Paid</Label>
            <Input
              id="paymentAmount"
              type="number"
              step="0.01"
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
            />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPaymentOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => updatePayment(Number(paymentAmount))}>
              Save Payment
            </Button>
            {invoice ? (
              <Button type="button" variant="secondary" onClick={() => updatePayment(invoice.totalAmount)}>
                Mark as Paid
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete invoice?"
        description="This will remove the invoice and recalculate the shopkeeper balance."
        confirmLabel="Delete"
        onConfirm={deleteInvoice}
      />
    </div>
  );
}

function InvoiceView({ invoice, shopkeeper }: { invoice: InvoiceDTO; shopkeeper: ShopkeeperDTO | null }) {
  return (
    <Card className="print-surface overflow-hidden">
      <CardContent className="p-0">
        <div className="border-b-2 border-emerald-600 p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-lg bg-emerald-600 text-lg font-bold text-white">
                MD
              </div>
              <div>
                <h2 className="text-3xl font-semibold text-slate-950">{DEFAULT_BUSINESS.name}</h2>
                <p className="text-slate-500">{DEFAULT_BUSINESS.tagline}</p>
                <p className="mt-2 text-sm text-slate-600">{DEFAULT_BUSINESS.address}</p>
                <p className="text-sm text-slate-600">{DEFAULT_BUSINESS.phone}</p>
              </div>
            </div>
            <div className="text-left md:text-right">
              <p className="text-4xl font-bold text-slate-950">INVOICE</p>
              <p className="mt-2 text-lg font-bold text-emerald-600">#{invoice.invoiceNumber}</p>
              <Badge className={`mt-3 ${statusTone(invoice.status)}`}>{invoice.status}</Badge>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-3">
          <InfoBlock title="Bill To">
            <p className="font-semibold">{shopkeeper?.name ?? "Shopkeeper"}</p>
            <p>{shopkeeper?.shopName ?? ""}</p>
            <p>{shopkeeper?.address ?? ""}</p>
            <p>{shopkeeper?.phone ?? ""}</p>
          </InfoBlock>
          <InfoBlock title="Invoice Info">
            <p>Date: {formatDate(invoice.createdAt)}</p>
            <p>Delivery: {formatDate(invoice.deliveryDate)}</p>
            <p>Status: {invoice.status}</p>
          </InfoBlock>
          <InfoBlock title="Notes">
            <Textarea value={invoice.notes || "Thank you for your business."} readOnly className="min-h-24 bg-slate-50" />
          </InfoBlock>
        </div>

        <div className="px-6 pb-6">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <Table>
              <TableHeader className="bg-emerald-600">
                <TableRow className="hover:bg-emerald-600">
                  <TableHead className="text-white">#</TableHead>
                  <TableHead className="text-white">Product</TableHead>
                  <TableHead className="text-white">Brand</TableHead>
                  <TableHead className="text-white">Size</TableHead>
                  <TableHead className="text-right text-white">Qty</TableHead>
                  <TableHead className="text-right text-white">Unit Price</TableHead>
                  <TableHead className="text-right text-white">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item, index) => (
                  <TableRow key={item._id ?? `${item.productName}-${index}`}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{item.productName}</TableCell>
                    <TableCell>{item.productBrand || "-"}</TableCell>
                    <TableCell>{item.productSize || "-"}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(item.totalPrice)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="ml-auto mt-6 w-full max-w-sm rounded-lg border border-slate-200">
            <TotalRow label="Subtotal" value={formatCurrency(invoice.subtotal)} />
            <TotalRow label="Discount" value={`-${formatCurrency(invoice.discount)}`} />
            <TotalRow label="Total Amount" value={formatCurrency(invoice.totalAmount)} strong />
            <TotalRow label="Amount Paid" value={formatCurrency(invoice.amountPaid)} tone="green" />
            <TotalRow label="Amount Remaining" value={formatCurrency(invoice.amountRemaining)} tone="red" strong last />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4 text-sm text-slate-600">
      <p className="mb-2 font-semibold uppercase tracking-normal text-emerald-600">{title}</p>
      {children}
    </div>
  );
}

function TotalRow({
  label,
  value,
  strong,
  tone,
  last,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "green" | "red";
  last?: boolean;
}) {
  return (
    <div className={`flex justify-between border-b border-slate-200 p-3 text-sm ${last ? "border-b-0" : ""}`}>
      <span className="text-slate-500">{label}</span>
      <span
        className={`${strong ? "text-lg font-bold" : "font-medium"} ${
          tone === "green" ? "text-emerald-700" : tone === "red" ? "text-rose-700" : "text-slate-950"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
