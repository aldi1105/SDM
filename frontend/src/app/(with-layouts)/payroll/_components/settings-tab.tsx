"use client";

import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { Button } from "@/components/tailgrids/core/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/tailgrids/core/card";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { payrollService } from "@/services/api/hr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

export function SettingsTab() {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canEdit = hasPermission(["payroll.calculate", "salary_components.manage"]);

  const { data, isLoading } = useQuery({
    queryKey: ["payroll-settings"],
    queryFn: async () => (await payrollService.getSettings()).data,
  });

  const [form, setForm] = useState({
    working_days_per_month: "22",
    overtime_hourly_divisor: "173",
    late_penalty_per_minute: "0",
    bpjs_kes_enabled: "1",
    bpjs_kes_rate: "1",
    bpjs_kes_cap: "12000000",
    bpjs_tk_enabled: "1",
    bpjs_tk_rate: "3",
    bpjs_tk_cap: "11000000",
    pph21_enabled: "1",
  });

  useEffect(() => {
    if (data) {
      setForm({
        working_days_per_month: String(data.working_days_per_month),
        overtime_hourly_divisor: String(data.overtime_hourly_divisor),
        late_penalty_per_minute: String(data.late_penalty_per_minute),
        bpjs_kes_enabled: String(data.bpjs_kes_enabled),
        bpjs_kes_rate: String(data.bpjs_kes_rate),
        bpjs_kes_cap: String(data.bpjs_kes_cap),
        bpjs_tk_enabled: String(data.bpjs_tk_enabled),
        bpjs_tk_rate: String(data.bpjs_tk_rate),
        bpjs_tk_cap: String(data.bpjs_tk_cap),
        pph21_enabled: String(data.pph21_enabled),
      });
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      payrollService.updateSettings({
        working_days_per_month: Number(form.working_days_per_month),
        overtime_hourly_divisor: Number(form.overtime_hourly_divisor),
        late_penalty_per_minute: Number(form.late_penalty_per_minute),
        bpjs_kes_enabled: form.bpjs_kes_enabled === "1" ? 1 : 0,
        bpjs_kes_rate: Number(form.bpjs_kes_rate),
        bpjs_kes_cap: Number(form.bpjs_kes_cap),
        bpjs_tk_enabled: form.bpjs_tk_enabled === "1" ? 1 : 0,
        bpjs_tk_rate: Number(form.bpjs_tk_rate),
        bpjs_tk_cap: Number(form.bpjs_tk_cap),
        pph21_enabled: form.pph21_enabled === "1" ? 1 : 0,
      }),
    onSuccess: (res) => {
      toast.success(res.message);
      void qc.invalidateQueries({ queryKey: ["payroll-settings"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan indikator penggajian");
    },
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <p className="text-sm text-text-tertiary">Memuat konfigurasi indikator penggajian...</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <CardHeader className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Indikator &amp; Aturan Perhitungan Payroll</CardTitle>
            <CardDescription className="text-xs">
              Sesuaikan pembagi hari kerja, tarif lembur, denda keterlambatan, BPJS, dan PPh21 sesuai kebijakan perusahaan.
            </CardDescription>
          </div>
          <Link
            href="/organization"
            className="text-xs font-medium text-primary-500 hover:underline"
          >
            Kelola Komponen Tunjangan &amp; Potongan →
          </Link>
        </CardHeader>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextInputField
            label="Hari Kerja / Bulan (Pembagi Alpa)"
            type="number"
            disabled={!canEdit}
            value={form.working_days_per_month}
            onChange={(e) => setForm({ ...form, working_days_per_month: e.target.value })}
          />
          <TextInputField
            label="Pembagi Jam Lembur (Standar: 173)"
            type="number"
            disabled={!canEdit}
            value={form.overtime_hourly_divisor}
            onChange={(e) => setForm({ ...form, overtime_hourly_divisor: e.target.value })}
          />
          <TextInputField
            label="Denda Terlambat / Menit (Rp)"
            type="number"
            disabled={!canEdit}
            value={form.late_penalty_per_minute}
            onChange={(e) => setForm({ ...form, late_penalty_per_minute: e.target.value })}
          />

          <SelectInputField
            label="Potongan BPJS Kesehatan"
            disabled={!canEdit}
            value={form.bpjs_kes_enabled}
            onChange={(e) => setForm({ ...form, bpjs_kes_enabled: e.target.value })}
          >
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </SelectInputField>
          <TextInputField
            label="Tarif BPJS Kesehatan (%)"
            type="number"
            step="0.1"
            disabled={!canEdit || form.bpjs_kes_enabled === "0"}
            value={form.bpjs_kes_rate}
            onChange={(e) => setForm({ ...form, bpjs_kes_rate: e.target.value })}
          />
          <TextInputField
            label="Batas Maksimal Gaji BPJS Kes (Rp)"
            type="number"
            disabled={!canEdit || form.bpjs_kes_enabled === "0"}
            value={form.bpjs_kes_cap}
            onChange={(e) => setForm({ ...form, bpjs_kes_cap: e.target.value })}
          />

          <SelectInputField
            label="Potongan BPJS Ketenagakerjaan"
            disabled={!canEdit}
            value={form.bpjs_tk_enabled}
            onChange={(e) => setForm({ ...form, bpjs_tk_enabled: e.target.value })}
          >
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </SelectInputField>
          <TextInputField
            label="Tarif BPJS Ketenagakerjaan (%)"
            type="number"
            step="0.1"
            disabled={!canEdit || form.bpjs_tk_enabled === "0"}
            value={form.bpjs_tk_rate}
            onChange={(e) => setForm({ ...form, bpjs_tk_rate: e.target.value })}
          />
          <TextInputField
            label="Batas Maksimal Gaji BPJS TK (Rp)"
            type="number"
            disabled={!canEdit || form.bpjs_tk_enabled === "0"}
            value={form.bpjs_tk_cap}
            onChange={(e) => setForm({ ...form, bpjs_tk_cap: e.target.value })}
          />

          <SelectInputField
            label="Perhitungan Pajak PPh21 Otomatis"
            disabled={!canEdit}
            value={form.pph21_enabled}
            onChange={(e) => setForm({ ...form, pph21_enabled: e.target.value })}
          >
            <option value="1">Aktif (Berdasarkan PTKP)</option>
            <option value="0">Nonaktif</option>
          </SelectInputField>
        </div>

        {canEdit && (
          <div className="mt-6 flex justify-end border-t border-border-primary pt-4">
            <Button onPress={() => saveMutation.mutate()} isDisabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : "Simpan Indikator Penggajian"}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
