"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import axios from "axios";
import { Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { ApiResponse, UserSummary } from "@/types";

interface SettingsForm {
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  email: string;
  businessLogo: string;
}

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>({
    businessName: "Milad Dairy",
    businessAddress: "",
    businessPhone: "",
    email: "",
    businessLogo: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await axios.get<ApiResponse<UserSummary>>("/api/settings");
        if (!response.data.success || !response.data.data) throw new Error(response.data.error ?? "Failed");
        const user = response.data.data;
        setForm({
          businessName: user.businessName ?? "Milad Dairy",
          businessAddress: user.businessAddress ?? "",
          businessPhone: user.businessPhone ?? "",
          email: user.email ?? "",
          businessLogo: user.businessLogo ?? "",
        });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to load settings");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function saveSettings() {
    setSaving(true);
    try {
      await axios.put("/api/settings", form);
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save settings");
    } finally {
      setSaving(false);
    }
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, businessLogo: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-6">
      <Header title="Settings" breadcrumb="Business profile and invoice branding" />
      {loading ? (
        <Card>
          <CardContent className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_28rem]">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input
                  id="businessName"
                  value={form.businessName}
                  onChange={(event) => setForm((current) => ({ ...current, businessName: event.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="businessAddress">Address</Label>
                <Textarea
                  id="businessAddress"
                  value={form.businessAddress}
                  onChange={(event) => setForm((current) => ({ ...current, businessAddress: event.target.value }))}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="businessPhone">Phone</Label>
                  <Input
                    id="businessPhone"
                    value={form.businessPhone}
                    onChange={(event) => setForm((current) => ({ ...current, businessPhone: event.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="logo">Logo</Label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                  <Upload className="h-4 w-4" />
                  Upload logo
                  <input id="logo" type="file" accept="image/*" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
                </label>
              </div>
              <Button type="button" onClick={saveSettings} disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invoice Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-4 border-b-2 border-emerald-600 pb-4">
                  <div className="grid h-16 w-16 place-items-center rounded-lg bg-emerald-600 text-lg font-bold text-white">
                    {form.businessLogo ? (
                      <Image
                        src={form.businessLogo}
                        alt="Business logo preview"
                        width={64}
                        height={64}
                        unoptimized
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                    ) : (
                      "MD"
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-950">{form.businessName}</h3>
                    <p className="text-sm text-slate-500">{form.businessAddress || "Business address"}</p>
                    <p className="text-sm text-slate-500">{form.businessPhone || "Phone number"}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                  This header style is used on invoice detail pages and PDFs.
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
