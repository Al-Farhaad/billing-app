"use client";

import { useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInvoices } from "@/hooks/useInvoices";
import { useProducts } from "@/hooks/useProducts";
import { useShopkeepers } from "@/hooks/useShopkeepers";
import { INVOICE_STATUSES } from "@/lib/constants";
import type { InvoiceStatus } from "@/types";

export default function InvoicesPage() {
  const [status, setStatus] = useState<InvoiceStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [shopkeeper, setShopkeeper] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const { invoices, loading, pagination, refetch } = useInvoices({
    status,
    shopkeeper: shopkeeper || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    page,
    limit: 20,
  });
  const { shopkeepers } = useShopkeepers({ limit: 100 });
  const { products } = useProducts({ limit: 200 });

  const filteredInvoices = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return invoices;
    return invoices.filter((invoice) => {
      const shopkeeperName =
        typeof invoice.shopkeeper === "string"
          ? ""
          : `${invoice.shopkeeper.shopName} ${invoice.shopkeeper.name} ${invoice.shopkeeper.phone}`;
      return `${invoice.invoiceNumber} ${invoice.status} ${shopkeeperName}`.toLowerCase().includes(term);
    });
  }, [invoices, search]);

  const shopkeeperOptions = useMemo(
    () => [
      { value: "", label: "All shopkeepers" },
      ...shopkeepers.map((item) => ({
        value: item._id,
        label: item.shopName,
        subtitle: `${item.name} - ${item.phone}`,
      })),
    ],
    [shopkeepers],
  );

  async function handleCreated() {
    setFormOpen(false);
    setPage(1);
    await refetch();
  }

  return (
    <div className="space-y-6">
      <Header
        title="Invoices"
        breadcrumb="Track invoices, payment status, and balances"
        actions={
          <Button type="button" className="hidden sm:inline-flex" onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            New Invoice
          </Button>
        }
      />

      <div className="flex justify-end sm:hidden">
        <Button type="button" onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4" />
          New Invoice
        </Button>
      </div>

      <Card className="rounded-full">
        <CardContent className="p-0">
          <div className="flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-3">
            <Search className="h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search invoice, shop, or status"
              className="h-full rounded-full border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_1fr]">
          <div className="grid gap-2">
            <Label>Status</Label>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as InvoiceStatus | "all");
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm"
            >
              <option value="all">All Statuses</option>
              {INVOICE_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label>Shopkeeper</Label>
            <Combobox
              options={shopkeeperOptions}
              value={shopkeeper}
              onChange={(value) => {
                setShopkeeper(value);
                setPage(1);
              }}
              placeholder="All shopkeepers"
            />
          </div>
          <div className="grid gap-2">
            <Label>From</Label>
            <Input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>To</Label>
            <Input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {filteredInvoices.length ? (
            <>
              <InvoiceTable invoices={filteredInvoices} loading={loading} />
              <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                <span>
                  Page {pagination?.page ?? page} of {pagination?.pages ?? 1}
                </span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(current - 1, 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={Boolean(pagination && page >= pagination.pages)}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <EmptyState
              icon={FileText}
              title="No invoices found"
              description="Create a new invoice or adjust the filters."
              actionLabel="New Invoice"
              onAction={() => setFormOpen(true)}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="w-[min(96vw,72rem)]">
          <DialogHeader>
            <DialogTitle>New Invoice</DialogTitle>
            <DialogDescription>Create a delivery invoice with products, payment, and PDF.</DialogDescription>
          </DialogHeader>
          <DialogBody className="max-h-[calc(100vh-9rem)] overflow-y-auto p-4 md:p-5">
            <InvoiceForm products={products} shopkeepers={shopkeepers} onCreated={handleCreated} />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}
