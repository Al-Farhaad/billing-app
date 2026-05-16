"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAppStore } from "@/store/useAppStore";
import type { ApiResponse, PaginatedResponse, ShopkeeperDTO } from "@/types";

interface UseShopkeepersParams {
  search?: string;
  page?: number;
  limit?: number;
}

export function useShopkeepers(params: UseShopkeepersParams = {}) {
  const { search, page, limit } = params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginatedResponse<ShopkeeperDTO>["pagination"] | null>(null);
  const shopkeepers = useAppStore((state) => state.shopkeepers);
  const setShopkeepers = useAppStore((state) => state.setShopkeepers);

  const fetchShopkeepers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<ApiResponse<PaginatedResponse<ShopkeeperDTO>>>("/api/shopkeepers", {
        params: { search, page, limit },
      });
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to load shopkeepers");
      }
      setShopkeepers(response.data.data.items);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load shopkeepers");
    } finally {
      setLoading(false);
    }
  }, [search, page, limit, setShopkeepers]);

  useEffect(() => {
    void fetchShopkeepers();
  }, [fetchShopkeepers]);

  return { shopkeepers, loading, error, pagination, refetch: fetchShopkeepers };
}
