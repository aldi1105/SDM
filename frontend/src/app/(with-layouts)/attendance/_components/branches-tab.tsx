"use client";

import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Badge } from "@/components/tailgrids/core/badge";
import { Button } from "@/components/tailgrids/core/button";
import { ApiClientError } from "@/lib/api-client";
import { branchesService } from "@/services/api/hr";
import type { Branch } from "@/types/hr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function BranchesTab({ canManage }: { canManage: boolean }) {
  const qc = useQueryClient();
  const [tableState, setTableState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "asc",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [deleting, setDeleting] = useState<Branch | null>(null);
  const [locating, setLocating] = useState(false);

  const [form, setForm] = useState({
    code: "",
    name: "",
    address: "",
    latitude: "-6.2087634",
    longitude: "106.8455990",
    radius_meters: "150",
    allow_anywhere: "0",
    is_active: "1",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setTableState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["branches-list", tableState],
    queryFn: () => branchesService.list(tableState),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        code: form.code,
        name: form.name,
        address: form.address || null,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        radius_meters: Number(form.radius_meters),
        allow_anywhere: form.allow_anywhere === "1",
        is_active: form.is_active === "1",
      };
      return editing ? branchesService.update(editing.id, payload) : branchesService.create(payload);
    },
    onSuccess: (res) => {
      toast.success(res.message);
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ["branches-list"] });
      void qc.invalidateQueries({ queryKey: ["branches-active"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan cabang");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => branchesService.remove(id),
    onSuccess: () => {
      toast.success("Cabang berhasil dihapus");
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ["branches-list"] });
      void qc.invalidateQueries({ queryKey: ["branches-active"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus cabang");
    },
  });

  const captureCurrentGps = () => {
    if (!navigator.geolocation) {
      toast.error("Browser tidak mendukung Geolocation");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(7);
        const lng = pos.coords.longitude.toFixed(7);
        setForm((prev) => ({
          ...prev,
          latitude: lat,
          longitude: lng,
        }));

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
          );
          if (res.ok) {
            const geo = (await res.json()) as { display_name?: string };
            if (geo.display_name) {
              setForm((prev) => ({
                ...prev,
                address: geo.display_name!,
              }));
            }
          }
          toast.success("Koordinat GPS & alamat berhasil diambil otomatis");
        } catch {
          toast.success("Koordinat GPS berhasil diambil (alamat gagal dimuat otomatis)");
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        toast.error(`Gagal mengambil lokasi GPS: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: "",
      name: "",
      address: "",
      latitude: "-6.2087634",
      longitude: "106.8455990",
      radius_meters: "150",
      allow_anywhere: "0",
      is_active: "1",
    });
    setModalOpen(true);
  };

  const openEdit = (b: Branch) => {
    setEditing(b);
    setForm({
      code: b.code,
      name: b.name,
      address: b.address ?? "",
      latitude: String(b.latitude),
      longitude: String(b.longitude),
      radius_meters: String(b.radius_meters),
      allow_anywhere: String(b.allow_anywhere),
      is_active: String(b.is_active),
    });
    setModalOpen(true);
  };

  const columns = useMemo<ColumnDef<Branch, unknown>[]>(
    () => [
      { accessorKey: "code", header: "Kode", cell: ({ row }) => <span className="font-semibold">{row.original.code}</span> },
      {
        accessorKey: "name",
        header: "Nama Cabang",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.name}</p>
            <p className="text-xs text-text-tertiary">{row.original.address || "-"}</p>
          </div>
        ),
      },
      {
        accessorKey: "allow_anywhere",
        header: "Mode GPS & Radius",
        cell: ({ row }) =>
          row.original.allow_anywhere === 1 ? (
            <Badge color="cyan">Bebas di Segala Tempat</Badge>
          ) : (
            <div className="text-xs">
              <p className="font-medium">Radius {row.original.radius_meters} m</p>
              <p className="text-text-tertiary">
                {Number(row.original.latitude).toFixed(5)}, {Number(row.original.longitude).toFixed(5)}
              </p>
            </div>
          ),
      },
      { accessorKey: "is_active", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.is_active} /> },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) =>
          canManage ? (
            <div className="flex items-center gap-1.5">
              <Button size="xs" appearance="outline" onPress={() => openEdit(row.original)}>
                Ubah
              </Button>
              <Button size="xs" variant="danger" appearance="outline" onPress={() => setDeleting(row.original)}>
                Hapus
              </Button>
            </div>
          ) : null,
      },
    ],
    [canManage],
  );

  return (
    <>
      <ServerDataTable
        title="Cabang & Titik GPS Absensi"
        description="Dikelola Super Admin: atur koordinat kantor & radius GPS, atau aktifkan mode absen di segala tempat."
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        state={tableState}
        onStateChange={handleStateChange}
        sortableKeys={["code", "name", "radius_meters"]}
        searchPlaceholder="Cari kode atau nama cabang..."
        headerActions={
          canManage ? (
            <Button size="sm" onPress={openCreate}>
              + Tambah Cabang GPS
            </Button>
          ) : null
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Ubah Cabang GPS" : "Tambah Cabang GPS"}
        footer={
          <>
            <Button appearance="outline" onPress={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button onPress={() => saveMutation.mutate()} isDisabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInputField
            label="Kode Cabang"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="CAB-BDG"
          />
          <TextInputField
            label="Nama Cabang"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Cabang Bandung"
          />
          <TextInputField
            label="Alamat"
            className="sm:col-span-2"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <SelectInputField
            label="Mode Lokasi"
            value={form.allow_anywhere}
            onChange={(e) => setForm({ ...form, allow_anywhere: e.target.value })}
          >
            <option value="0">Wajib Dalam Radius GPS Kantor</option>
            <option value="1">Bebas di Segala Tempat (Anywhere)</option>
          </SelectInputField>
          <TextInputField
            label="Radius Maksimal (meter)"
            type="number"
            disabled={form.allow_anywhere === "1"}
            value={form.radius_meters}
            onChange={(e) => setForm({ ...form, radius_meters: e.target.value })}
          />
          <TextInputField
            label="Latitude"
            type="number"
            step="0.0000001"
            disabled={form.allow_anywhere === "1"}
            value={form.latitude}
            onChange={(e) => setForm({ ...form, latitude: e.target.value })}
          />
          <TextInputField
            label="Longitude"
            type="number"
            step="0.0000001"
            disabled={form.allow_anywhere === "1"}
            value={form.longitude}
            onChange={(e) => setForm({ ...form, longitude: e.target.value })}
          />
          {form.allow_anywhere === "0" && (
            <div className="sm:col-span-2">
              <Button type="button" size="sm" appearance="outline" onPress={captureCurrentGps} isDisabled={locating}>
                {locating ? "Mengambil GPS & Alamat..." : "Ambil Koordinat GPS & Alamat Otomatis"}
              </Button>
            </div>
          )}
          <SelectInputField
            label="Status"
            value={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.value })}
          >
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </SelectInputField>
        </div>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Hapus Cabang"
        description={`Yakin ingin menghapus cabang ${deleting?.name}?`}
        confirmLabel="Hapus"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </>
  );
}
