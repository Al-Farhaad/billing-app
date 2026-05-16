"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { FileText, Phone } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils";
import type { ApiResponse, InvoiceDTO, ShopkeeperDTO } from "@/types";

interface ShopkeeperDetail {
  shopkeeper: ShopkeeperDTO;
  invoices: InvoiceDTO[];
}

export default function ShopkeeperDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ShopkeeperDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await axios.get<ApiResponse<ShopkeeperDetail>>(`/api/shopkeepers/${params.id}`);
        if (!response.data.success || !response.data.data) throw new Error(response.data.error ?? "Failed");
        setData(response.data.data);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to load shopkeeper");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [params.id]);

  return (
    <div className="space-y-6">
      <Header
        title={data?.shopkeeper.shopName ?? "Shopkeeper"}
        breadcrumb={data?.shopkeeper.name ?? "Invoice history"}
      />

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-600" />
              {data?.shopkeeper.phone ?? "-"}
            </p>
            <p className="text-slate-500">{data?.shopkeeper.address ?? "No address saved"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Due</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-rose-700">{formatCurrency(data?.shopkeeper.totalDue ?? 0)}</p>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader>
        <CardContent>
          {data?.invoices?.length ? (
            <InvoiceTable invoices={data.invoices} loading={loading} />
          ) : (
            <EmptyState icon={FileText} title="No invoice history" description="Invoices for this shopkeeper will appear here." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
