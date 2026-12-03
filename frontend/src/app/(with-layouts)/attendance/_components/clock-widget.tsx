"use client";

import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { Card } from "@/components/tailgrids/core/card";
import { Input } from "@/components/tailgrids/core/input";
import { ApiClientError } from "@/lib/api-client";
import { attendanceService, branchesService } from "@/services/api/hr";
import { formatDateTimeID, formatMinutesToHours } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

export function ClockWidget() {
  const qc = useQueryClient();
  const [notes, setNotes] = useState("");
  const [isRemote, setIsRemote] = useState(false);
  const [branchId, setBranchId] = useState<string>("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["attendance-today"],
    queryFn: async () => (await attendanceService.today()).data,
  });

  const branchesQuery = useQuery({
    queryKey: ["branches-active"],
    queryFn: async () => (await branchesService.list({ is_active: 1, per_page: 100 })).data,
  });

  useEffect(() => {
    if (!branchId && (branchesQuery.data?.length ?? 0) > 0) {
      setBranchId(String(branchesQuery.data![0].id));
    }
  }, [branchId, branchesQuery.data]);

  const requestGps = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) toast.error("Browser tidak mendukung Geolocation");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
        if (!silent) toast.success("Lokasi GPS berhasil diperbarui");
      },
      (err) => {
        setGpsLoading(false);
        if (!silent) toast.error(`Gagal mengambil GPS: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  useEffect(() => {
    requestGps(true);
  }, []);

  const clockInMutation = useMutation({
    mutationFn: () =>
      attendanceService.clockIn({
        is_remote: isRemote,
        notes: notes || undefined,
        branch_id: branchId ? Number(branchId) : undefined,
        latitude: coords?.lat,
        longitude: coords?.lng,
      }),
    onSuccess: (res) => {
      toast.success(res.message);
      setNotes("");
      void qc.invalidateQueries({ queryKey: ["attendance-today"] });
      void qc.invalidateQueries({ queryKey: ["attendance-list"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal clock-in");
    },
  });

  const clockOutMutation = useMutation({
    mutationFn: () =>
      attendanceService.clockOut({
        branch_id: branchId ? Number(branchId) : undefined,
        latitude: coords?.lat,
        longitude: coords?.lng,
      }),
    onSuccess: (res) => {
      toast.success(res.message);
      void qc.invalidateQueries({ queryKey: ["attendance-today"] });
      void qc.invalidateQueries({ queryKey: ["attendance-list"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal clock-out");
    },
  });

  if (isLoading) {
    return (
      <Card className="p-5">
        <p className="text-sm text-text-tertiary">Memuat status absensi hari ini...</p>
      </Card>
    );
  }

  if (!data?.employee_id) {
    return (
      <Card className="p-5">
        <p className="text-sm text-text-tertiary">
          Akun Anda tidak tertaut dengan profil karyawan sehingga clock-in mandiri tidak aktif.
        </p>
      </Card>
    );
  }

  const rec = data.record;
  const shift = data.shift;

  return (
    <Card className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-text-primary">Absensi GPS Hari Ini ({data.date})</h2>
          {rec ? <StatusBadge status={rec.status} /> : <StatusBadge status="pending" labelOverride="Belum Clock-In" />}
        </div>
        <p className="text-xs text-text-tertiary">
          Shift: {shift ? `${(shift as { shift_name?: string; name?: string }).shift_name ?? shift.name} (${shift.start_time} - ${shift.end_time})` : "-"} ·{" "}
          GPS: {coords ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : gpsLoading ? "Mencari lokasi..." : "Belum terdeteksi"}
        </p>
        {rec && (
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-text-secondary">
            <span>Masuk: <strong>{formatDateTimeID(rec.clock_in)}</strong></span>
            <span>Pulang: <strong>{formatDateTimeID(rec.clock_out)}</strong></span>
            <span>Durasi Kerja: <strong>{formatMinutesToHours(rec.work_minutes)}</strong></span>
            {rec.late_minutes > 0 && (
              <span className="text-warning-500">Terlambat: <strong>{rec.late_minutes} mnt</strong></span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {(!rec || !rec.clock_out) && (
          <>
            <select
              aria-label="Pilih Cabang Absensi"
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
            >
              {(branchesQuery.data ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} - {b.name} {b.allow_anywhere === 1 ? "(Segala Tempat)" : `(Radius ${b.radius_meters}m)`}
                </option>
              ))}
            </select>
            <Button type="button" size="sm" appearance="outline" onPress={() => requestGps(false)} isDisabled={gpsLoading}>
              {gpsLoading ? "Mencari GPS..." : "Refresh GPS"}
            </Button>
          </>
        )}

        {!rec && (
          <>
            <Input
              aria-label="Catatan absensi"
              placeholder="Catatan (opsional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-40 py-2 text-xs"
            />
            <label className="flex items-center gap-1.5 text-xs text-text-secondary">
              <input
                type="checkbox"
                checked={isRemote}
                onChange={(e) => setIsRemote(e.target.checked)}
                className="rounded border-card-border text-primary-500"
              />
              WFH
            </label>
            <Button
              size="sm"
              onPress={() => clockInMutation.mutate()}
              isDisabled={clockInMutation.isPending}
            >
              {clockInMutation.isPending ? "Memproses..." : "Clock-In GPS"}
            </Button>
          </>
        )}

        {rec && !rec.clock_out && (
          <Button
            size="sm"
            variant="success"
            onPress={() => clockOutMutation.mutate()}
            isDisabled={clockOutMutation.isPending}
          >
            {clockOutMutation.isPending ? "Memproses..." : "Clock-Out GPS"}
          </Button>
        )}

        {rec && rec.clock_out && (
          <span className="rounded-lg bg-background-gray-primary px-3 py-2 text-xs font-medium text-success-500">
            Absensi hari ini selesai
          </span>
        )}
      </div>
    </Card>
  );
}
