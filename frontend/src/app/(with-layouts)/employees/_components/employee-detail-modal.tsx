"use client";

import { FormModal } from "@/components/hr/form-modal";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { Input } from "@/components/tailgrids/core/input";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { employeesService, salaryComponentsService } from "@/services/api/hr";
import type { SalaryComponent } from "@/types/hr";
import { formatDateID, formatIDR } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function EmployeeDetailModal({
  employeeId,
  isOpen,
  onOpenChange,
}: {
  employeeId: number | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canEditComponents = hasPermission(["employees.update", "salary_components.manage"]);

  const { data: detail, isLoading } = useQuery({
    queryKey: ["employee-detail", employeeId],
    enabled: Boolean(employeeId && isOpen),
    queryFn: async () => (await employeesService.get(employeeId!)).data,
  });

  const { data: masterComponents } = useQuery({
    queryKey: ["salary-components-all"],
    enabled: isOpen,
    queryFn: async () => (await salaryComponentsService.list({ per_page: 100, is_active: 1 })).data,
  });

  const [selectedMap, setSelectedMap] = useState<Record<number, string>>({});

  useEffect(() => {
    if (detail?.salary_components) {
      const next: Record<number, string> = {};
      detail.salary_components.forEach((sc) => {
        if (sc.is_active) {
          next[sc.component_id] = String(sc.amount);
        }
      });
      setSelectedMap(next);
    } else {
      setSelectedMap({});
    }
  }, [detail]);

  const syncMutation = useMutation({
    mutationFn: async () => {
      if (!employeeId) return;
      const items = Object.entries(selectedMap)
        .filter(([, val]) => val !== "" && Number(val) >= 0)
        .map(([compId, val]) => ({
          component_id: Number(compId),
          amount: Number(val),
          is_active: true,
        }));
      return employeesService.syncSalaryComponents(employeeId, items);
    },
    onSuccess: () => {
      toast.success("Komponen gaji personal karyawan diperbarui");
      qc.invalidateQueries({ queryKey: ["employee-detail", employeeId] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan komponen gaji");
    },
  });

  const toggleComponent = (comp: SalaryComponent, checked: boolean) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (checked) {
        next[comp.id] = String(comp.default_amount);
      } else {
        delete next[comp.id];
      }
      return next;
    });
  };

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={detail ? `${detail.full_name} (${detail.employee_code})` : "Detail Karyawan"}
      description="Informasi kepegawaian, data bank terproteksi, dan komponen gaji personal."
      maxWidthClass="max-w-3xl"
    >
      {isLoading || !detail ? (
        <div className="py-10 text-center text-sm text-text-tertiary">Memuat detail karyawan...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-card-border bg-background-gray-primary p-4 text-xs sm:grid-cols-3">
            <div>
              <p className="text-text-tertiary">Departemen &amp; Jabatan</p>
              <p className="mt-0.5 font-semibold text-text-primary">
                {detail.department_name} · {detail.position_title}
              </p>
            </div>
            <div>
              <p className="text-text-tertiary">Status &amp; Tipe</p>
              <div className="mt-1 flex gap-1.5">
                <StatusBadge status={detail.employment_status} />
                <StatusBadge status={detail.employment_type} />
              </div>
            </div>
            <div>
              <p className="text-text-tertiary">Gaji Pokok</p>
              <p className="mt-0.5 font-semibold text-primary-600">{formatIDR(detail.base_salary)}</p>
            </div>
            <div>
              <p className="text-text-tertiary">Email &amp; Telepon</p>
              <p className="mt-0.5 font-medium text-text-primary">{detail.email}</p>
              <p className="text-text-secondary">{detail.phone || "-"}</p>
            </div>
            <div>
              <p className="text-text-tertiary">NIK / NPWP (Terproteksi)</p>
              <p className="mt-0.5 font-medium text-text-primary">
                {detail.national_id || detail.national_id_masked || "-"}
              </p>
              <p className="text-text-secondary">{detail.npwp || detail.npwp_masked || "-"}</p>
            </div>
            <div>
              <p className="text-text-tertiary">Rekening Bank &amp; PTKP</p>
              <p className="mt-0.5 font-medium text-text-primary">
                {detail.bank_name || "-"} · {detail.bank_account || detail.bank_account_masked || "-"}
              </p>
              <p className="text-text-secondary">
                PTKP: {detail.ptkp_status} · Masuk: {formatDateID(detail.join_date)}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Komponen Gaji Personal (Override Default)
                </h3>
                <p className="text-xs text-text-tertiary">
                  Centang untuk menetapkan nominal khusus di luar komponen default perusahaan.
                </p>
              </div>
              {canEditComponents && (
                <Button size="sm" onPress={() => syncMutation.mutate()} isDisabled={syncMutation.isPending}>
                  {syncMutation.isPending ? "Menyimpan..." : "Simpan Komponen"}
                </Button>
              )}
            </div>

            <div className="divide-y divide-border-primary rounded-xl border border-card-border">
              {(masterComponents ?? []).map((comp) => {
                const isSelected = selectedMap[comp.id] !== undefined;
                return (
                  <div key={comp.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                    <label className="flex items-center gap-2.5 text-xs">
                      <input
                        type="checkbox"
                        disabled={!canEditComponents}
                        checked={isSelected}
                        onChange={(e) => toggleComponent(comp, e.target.checked)}
                        className="size-4 rounded border-card-border text-primary-500"
                      />
                      <span>
                        <span className="font-semibold text-text-primary">{comp.name}</span>{" "}
                        <span className="text-text-tertiary">
                          ({comp.code} · {comp.type === "earning" ? "Pendapatan" : "Potongan"} ·{" "}
                          {comp.calculation_type === "percentage_of_base"
                            ? `${comp.default_amount}%`
                            : formatIDR(comp.default_amount)}
                          )
                        </span>
                      </span>
                    </label>

                    {isSelected && (
                      <div className="w-40">
                        <Input
                          type="number"
                          min={0}
                          disabled={!canEditComponents}
                          value={selectedMap[comp.id]}
                          onChange={(e) =>
                            setSelectedMap((prev) => ({ ...prev, [comp.id]: e.target.value }))
                          }
                          className="w-full py-1.5 text-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </FormModal>
  );
}
