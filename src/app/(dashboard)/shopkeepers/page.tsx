"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import { Plus, Search, Store } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { ShopkeeperCard } from "@/components/shopkeepers/ShopkeeperCard";
import { ShopkeeperForm } from "@/components/shopkeepers/ShopkeeperForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { useShopkeepers } from "@/hooks/useShopkeepers";
import type { ApiResponse, ShopkeeperDTO } from "@/types";
import type { ShopkeeperInput } from "@/validations/shopkeeperSchema";

export default function ShopkeepersPage() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<ShopkeeperDTO | null>(null);
  const [deleting, setDeleting] = useState<ShopkeeperDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { shopkeepers, loading, refetch } = useShopkeepers({ limit: 100 });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return shopkeepers;
    return shopkeepers.filter((shopkeeper) =>
      `${shopkeeper.name} ${shopkeeper.shopName} ${shopkeeper.phone}`.toLowerCase().includes(term),
    );
  }, [search, shopkeepers]);

  async function saveShopkeeper(values: ShopkeeperInput) {
    setSubmitting(true);
    try {
      if (editing) {
        await axios.put<ApiResponse<ShopkeeperDTO>>(`/api/shopkeepers/${editing._id}`, values);
        toast.success("Shopkeeper updated");
      } else {
        await axios.post<ApiResponse<ShopkeeperDTO>>("/api/shopkeepers", values);
        toast.success("Shopkeeper added");
      }
      setFormOpen(false);
      setEditing(null);
      await refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save shopkeeper");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteShopkeeper() {
    if (!deleting) return;
    try {
      await axios.delete(`/api/shopkeepers/${deleting._id}`);
      toast.success("Shopkeeper deleted");
      setDeleting(null);
      await refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete shopkeeper");
    }
  }

  return (
    <div className="space-y-6">
      <Header
        title="Shopkeepers"
        breadcrumb="Manage customers and outstanding balances"
        actions={
          <Button
            type="button"
            className="hidden sm:inline-flex"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Shopkeeper
          </Button>
        }
      />

      <div className="flex justify-end sm:hidden">
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Shopkeeper
        </Button>
      </div>

      <Card className="rounded-full">
        <CardContent className="p-0">
          <div className="flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-3">
            <Search className="h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by shop, owner, or phone"
              className="h-full rounded-full border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((shopkeeper) => (
            <ShopkeeperCard
              key={shopkeeper._id}
              shopkeeper={shopkeeper}
              onEdit={(value) => {
                setEditing(value);
                setFormOpen(true);
              }}
              onDelete={setDeleting}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Store}
          title="No shopkeepers found"
          description="Add the first shopkeeper to begin issuing invoices."
          actionLabel="Add Shopkeeper"
          onAction={() => setFormOpen(true)}
        />
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Shopkeeper" : "Add Shopkeeper"}</DialogTitle>
            <DialogDescription>Keep shopkeeper contact and billing details up to date.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ShopkeeperForm shopkeeper={editing} onSubmit={saveShopkeeper} submitting={submitting} />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete shopkeeper?"
        description="This is only allowed when the shopkeeper has no invoices."
        confirmLabel="Delete"
        onConfirm={deleteShopkeeper}
      />
    </div>
  );
}
