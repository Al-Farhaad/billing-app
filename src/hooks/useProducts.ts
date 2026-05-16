"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAppStore } from "@/store/useAppStore";
import type { ApiResponse, PaginatedResponse, ProductCategory, ProductDTO } from "@/types";

interface UseProductsParams {
  category?: ProductCategory | "all";
  includeInactive?: boolean;
  page?: number;
  limit?: number;
}

export function useProducts(params: UseProductsParams = {}) {
  const { category, includeInactive, page, limit } = params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginatedResponse<ProductDTO>["pagination"] | null>(null);
  const products = useAppStore((state) => state.products);
  const setProducts = useAppStore((state) => state.setProducts);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<ApiResponse<PaginatedResponse<ProductDTO>>>("/api/products", {
        params: { category, includeInactive, page, limit },
      });
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to load products");
      }
      setProducts(response.data.data.items);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load products");
    } finally {
      setLoading(false);
    }
  }, [category, includeInactive, page, limit, setProducts]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return { products, loading, error, pagination, refetch: fetchProducts };
}
