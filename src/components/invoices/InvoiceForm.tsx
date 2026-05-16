"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { type Resolver, useFieldArray, useForm, useWatch } from "react-hook-form";
import axios from "axios";
import { CalendarDays, Download, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { invoiceSchema, type InvoiceInput } from "@/validations/invoiceSchema";
import { downloadInvoicePDF } from "@/components/invoices/InvoicePDF";
import { formatCurrency } from "@/lib/utils";
import type { ApiResponse, InvoiceDTO, ProductDTO, ShopkeeperDTO, UserSummary } from "@/types";

interface InvoiceFormProps {
  products: ProductDTO[];
  shopkeepers: ShopkeeperDTO[];
  business?: Partial<UserSummary> | null;
  invoice?: InvoiceDTO | null;
  onCreated?: (invoice: InvoiceDTO) => void;
  onSaved?: (invoice: InvoiceDTO) => void;
  onCancel?: () => void;
}

function getDefaultValues(invoice?: InvoiceDTO | null): InvoiceInput {
  if (!invoice) {
    return {
      shopkeeper: "",
      deliveryDate: new Date(),
      discount: 0,
      amountPaid: 0,
      notes: "",
      items: [{ product: "", quantity: 1, unitPrice: 0 }],
    };
  }

  return {
    shopkeeper: typeof invoice.shopkeeper === "string" ? invoice.shopkeeper : invoice.shopkeeper._id,
    deliveryDate: new Date(invoice.deliveryDate),
    discount: invoice.discount,
    amountPaid: invoice.amountPaid,
    notes: invoice.notes ?? "",
    items: invoice.items.length
      ? invoice.items.map((item) => ({
          product: typeof item.product === "string" ? item.product : item.product._id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        }))
      : [{ product: "", quantity: 1, unitPrice: 0 }],
  };
}

export function InvoiceForm({ products, shopkeepers, business, invoice, onCreated, onSaved, onCancel }: InvoiceFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [downloadAfterSave, setDownloadAfterSave] = useState(false);
  const [paidFull, setPaidFull] = useState(false);
  const isEditing = Boolean(invoice);

  const form = useForm<InvoiceInput>({
    resolver: zodResolver(invoiceSchema) as unknown as Resolver<InvoiceInput>,
    defaultValues: getDefaultValues(invoice),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  const watchedItems = useWatch({ control: form.control, name: "items" }) ?? [];
  const selectedShopkeeper = useWatch({ control: form.control, name: "shopkeeper" });
  const deliveryDate = useWatch({ control: form.control, name: "deliveryDate" });
  const discount = Number(useWatch({ control: form.control, name: "discount" }) ?? 0);
  const amountPaid = Number(useWatch({ control: form.control, name: "amountPaid" }) ?? 0);

  const subtotal = watchedItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );
  const totalAmount = Math.max(subtotal - discount, 0);
  const amountRemaining = Math.max(totalAmount - amountPaid, 0);

  const productOptions = useMemo(
    () =>
      products.map((product) => ({
        value: product._id,
        label: product.name,
        subtitle: `${product.brand || "No brand"} - ${product.size || product.unit} - ${formatCurrency(product.price)}`,
      })),
    [products],
  );

  const shopkeeperOptions = useMemo(
    () =>
      shopkeepers.map((shopkeeper) => ({
        value: shopkeeper._id,
        label: shopkeeper.shopName,
        subtitle: `${shopkeeper.name} - ${shopkeeper.phone}`,
      })),
    [shopkeepers],
  );

  useEffect(() => {
    form.reset(getDefaultValues(invoice));
    setPaidFull(false);
  }, [form, invoice]);

  useEffect(() => {
    if (paidFull) {
      form.setValue("amountPaid", totalAmount, { shouldValidate: true });
    }
  }, [form, paidFull, totalAmount]);

  async function submit(values: InvoiceInput, shouldDownload: boolean) {
    setSubmitting(true);
    try {
      const response = isEditing
        ? await axios.put<ApiResponse<InvoiceDTO>>(`/api/invoices/${invoice?._id}`, values)
        : await axios.post<ApiResponse<InvoiceDTO>>("/api/invoices", values);
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to save invoice");
      }
      toast.success(isEditing ? "Invoice updated" : "Invoice saved");
      onCreated?.(response.data.data);
      onSaved?.(response.data.data);
      if (shouldDownload) {
        await downloadInvoicePDF(response.data.data, business);
      }
      if (!isEditing) {
        form.reset(getDefaultValues());
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save invoice");
    } finally {
      setSubmitting(false);
      setDownloadAfterSave(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nativeEvent = event.nativeEvent as SubmitEvent;
    const submitter = nativeEvent.submitter instanceof HTMLButtonElement ? nativeEvent.submitter : null;
    const shouldDownload = submitter?.dataset.download === "true";
    setDownloadAfterSave(shouldDownload);
    void form.handleSubmit((values) => submit(values, shouldDownload))(event);
  }

  return (
    <form
      className="space-y-6"
      onSubmit={onSubmit}
    >
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Invoice" : "Invoice Header"}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          <div className="grid gap-2">
            <Label>Shopkeeper</Label>
            <Combobox
              options={shopkeeperOptions}
              value={selectedShopkeeper}
              onChange={(value) => form.setValue("shopkeeper", value, { shouldValidate: true })}
              placeholder="Select shopkeeper"
              searchPlaceholder="Search shops..."
            />
            <FieldError message={form.formState.errors.shopkeeper?.message} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="deliveryDate">Delivery Date</Label>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                id="deliveryDate"
                type="date"
                className="pl-9"
                value={toDateInput(deliveryDate)}
                onChange={(event) =>
                  form.setValue("deliveryDate", new Date(event.target.value), { shouldValidate: true })
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="invoiceNumber">Invoice Number</Label>
            <Input id="invoiceNumber" value={invoice?.invoiceNumber ?? "Auto generated on save"} readOnly />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ product: "", quantity: 1, unitPrice: 0 })}
          >
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field, index) => {
            const row = watchedItems[index];
            const total = Number(row?.quantity || 0) * Number(row?.unitPrice || 0);
            return (
              <div key={field.id} className="grid gap-3 rounded-lg border border-slate-200 p-3 lg:grid-cols-[2fr_0.7fr_0.9fr_0.9fr_auto] lg:items-end">
                <div className="grid gap-2">
                  <Label>Product</Label>
                  <Combobox
                    options={productOptions}
                    value={row?.product}
                    onChange={(value) => {
                      const product = products.find((item) => item._id === value);
                      form.setValue(`items.${index}.product`, value, { shouldValidate: true });
                      if (product) {
                        form.setValue(`items.${index}.unitPrice`, product.price, { shouldValidate: true });
                      }
                    }}
                    placeholder="Select product"
                    searchPlaceholder="Search product or brand..."
                  />
                  <FieldError message={form.formState.errors.items?.[index]?.product?.message} />
                </div>
                <div className="grid gap-2">
                  <Label>Qty</Label>
                  <Input type="number" step="0.01" min="0" {...form.register(`items.${index}.quantity`)} />
                </div>
                <div className="grid gap-2">
                  <Label>Unit Price</Label>
                  <Input type="number" step="0.01" min="0" {...form.register(`items.${index}.unitPrice`)} />
                </div>
                <div className="grid gap-2">
                  <Label>Total</Label>
                  <Input value={formatCurrency(total)} readOnly />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea {...form.register("notes")} placeholder="Delivery notes or payment terms" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SummaryRow label="Subtotal" value={formatCurrency(subtotal)} />
            <div className="grid gap-2">
              <Label htmlFor="discount">Discount</Label>
              <Input id="discount" type="number" step="0.01" min="0" {...form.register("discount")} />
            </div>
            <SummaryRow label="Total Amount" value={formatCurrency(totalAmount)} strong />
            <div className="grid gap-2">
              <Label htmlFor="amountPaid">Amount Paid</Label>
              <Input id="amountPaid" type="number" step="0.01" min="0" {...form.register("amountPaid")} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300"
                checked={paidFull}
                onChange={(event) => setPaidFull(event.target.checked)}
              />
              Paid full
            </label>
            <div className="rounded-lg bg-rose-50 p-4 text-rose-700">
              <SummaryRow label="Amount Remaining" value={formatCurrency(amountRemaining)} strong />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col justify-end gap-3 sm:flex-row">
        {isEditing && onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          disabled={submitting}
          data-download="false"
        >
          <Save className="h-4 w-4" />
          {submitting && !downloadAfterSave ? "Saving..." : isEditing ? "Update Invoice" : "Save Invoice"}
        </Button>
        <Button
          type="submit"
          variant="outline"
          disabled={submitting}
          data-download="true"
        >
          <Download className="h-4 w-4" />
          {submitting && downloadAfterSave
            ? "Saving..."
            : isEditing
              ? "Update & Download PDF"
              : "Save & Download PDF"}
        </Button>
      </div>
    </form>
  );
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className={strong ? "text-lg font-bold text-slate-950" : "font-medium text-slate-900"}>{value}</span>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-rose-600">{message}</p> : null;
}

function toDateInput(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}
