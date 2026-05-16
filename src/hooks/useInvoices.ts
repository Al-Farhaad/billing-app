"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAppStore } from "@/store/useAppStore";
import type { ApiResponse, InvoiceDTO, InvoiceStatus, PaginatedResponse } from "@/types";

interface UseInvoicesParams {
  status?: InvoiceStatus | "all";
  shopkeeper?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export function useInvoices(params: UseInvoicesParams = {}) {
  const { status, shopkeeper, dateFrom, dateTo, page, limit } = params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginatedResponse<InvoiceDTO>["pagination"] | null>(null);
  const invoices = useAppStore((state) => state.invoices);
  const setInvoices = useAppStore((state) => state.setInvoices);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<ApiResponse<PaginatedResponse<InvoiceDTO>>>("/api/invoices", {
        params: { status, shopkeeper, dateFrom, dateTo, page, limit },
      });
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to load invoices");
      }
      setInvoices(response.data.data.items);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load invoices");
    } finally {
      setLoading(false);
    }
  }, [
    status,
    shopkeeper,
    dateFrom,
    dateTo,
    page,
    limit,
    setInvoices,
  ]);

  useEffect(() => {
    void fetchInvoices();
  }, [fetchInvoices]);

  return { invoices, loading, error, pagination, refetch: fetchInvoices };
}
