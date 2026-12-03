"use client";

import { SelectInputField, TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { FormModal } from "@/components/hr/form-modal";
import { Button } from "@/components/tailgrids/core/button";
import { ApiClientError } from "@/lib/api-client";
import { employeesService } from "@/services/api/hr";
import type { Department, Employee, Position, Shift } from "@/types/hr";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

interface EmployeeFormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
  departments: Department[];
  positions: Position[];
  shifts: Shift[];
}

export function EmployeeFormModal({
  isOpen,
  onOpenChange,
  employee,
  departments,
  positions,
  shifts,
}: EmployeeFormModalProps) {
  const qc = useQueryClient();
  const isEdit = Boolean(employee);

  const [form, setForm] = useState({
    employee_code: "",
    full_name: "",
    email: "",
    phone: "",
    national_id: "",
    npwp: "",
    bank_name: "BCA",
    bank_account: "",
    department_id: "",
    position_id: "",
    shift_id: "",
    employment_type: "permanent",
    employment_status: "active",
    ptkp_status: "TK/0",
    join_date: new Date().toISOString().slice(0, 10),
    base_salary: "10000000",
    address: "",
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setErrors({});
    if (employee) {
      setForm({
        employee_code: employee.employee_code,
        full_name: employee.full_name,
        email: employee.email,
        phone: employee.phone ?? "",
        national_id: "",
        npwp: "",
        bank_name: employee.bank_name ?? "",
        bank_account: "",
        department_id: String(employee.department_id),
        position_id: String(employee.position_id),
        shift_id: String(employee.shift_id),
        employment_type: employee.employment_type,
        employment_status: employee.employment_status,
        ptkp_status: employee.ptkp_status,
        join_date: employee.join_date,
        base_salary: String(employee.base_salary),
        address: employee.address ?? "",
      });
    } else {
      setForm({
        employee_code: `EMP-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 899))}`,
        full_name: "",
        email: "",
        phone: "",
        national_id: "",
        npwp: "",
        bank_name: "BCA",
        bank_account: "",
        department_id: departments[0] ? String(departments[0].id) : "",
        position_id: positions[0] ? String(positions[0].id) : "",
        shift_id: shifts[0] ? String(shifts[0].id) : "",
        employment_type: "permanent",
        employment_status: "active",
        ptkp_status: "TK/0",
        join_date: new Date().toISOString().slice(0, 10),
        base_salary: "10000000",
        address: "",
      });
    }
  }, [employee, isOpen, departments, positions, shifts]);

  const mutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        ...form,
        department_id: Number(form.department_id),
        position_id: Number(form.position_id),
        shift_id: Number(form.shift_id),
        base_salary: Number(form.base_salary),
      };
      if (isEdit && employee) {
        return employeesService.update(employee.id, payload);
      }
      return employeesService.create(payload);
    },
    onSuccess: (res) => {
      toast.success(res.message);
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      onOpenChange(false);
    },
    onError: (err) => {
      if (err instanceof ApiClientError) {
        if (err.errors) setErrors(err.errors);
        toast.error(err.message);
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };

  const setField = (key: keyof typeof form, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <FormModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={isEdit ? `Ubah Data: ${employee?.full_name}` : "Tambah Karyawan Baru"}
      description="Data identitas sensitif (NIK, NPWP, No. Rekening) akan dienkripsi otomatis oleh backend."
      maxWidthClass="max-w-3xl"
    >
      <form id="employee-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInputField
          label="Kode Karyawan (NIK)"
          required
          value={form.employee_code}
          onChange={(e) => setField("employee_code", e.target.value)}
          error={errors.employee_code?.[0]}
        />
        <TextInputField
          label="Nama Lengkap"
          required
          value={form.full_name}
          onChange={(e) => setField("full_name", e.target.value)}
          error={errors.full_name?.[0]}
        />
        <TextInputField
          label="Email Perusahaan"
          type="email"
          required
          value={form.email}
          onChange={(e) => setField("email", e.target.value)}
          error={errors.email?.[0]}
        />
        <TextInputField
          label="Nomor Telepon"
          value={form.phone}
          onChange={(e) => setField("phone", e.target.value)}
          error={errors.phone?.[0]}
        />

        <SelectInputField
          label="Departemen"
          required
          value={form.department_id}
          onChange={(e) => setField("department_id", e.target.value)}
          error={errors.department_id?.[0]}
        >
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} ({d.code})
            </option>
          ))}
        </SelectInputField>

        <SelectInputField
          label="Jabatan"
          required
          value={form.position_id}
          onChange={(e) => setField("position_id", e.target.value)}
          error={errors.position_id?.[0]}
        >
          {positions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.level})
            </option>
          ))}
        </SelectInputField>

        <SelectInputField
          label="Shift Kerja"
          required
          value={form.shift_id}
          onChange={(e) => setField("shift_id", e.target.value)}
        >
          {shifts.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </SelectInputField>

        <TextInputField
          label="Tanggal Bergabung"
          type="date"
          required
          value={form.join_date}
          onChange={(e) => setField("join_date", e.target.value)}
          error={errors.join_date?.[0]}
        />

        <SelectInputField
          label="Tipe Kepegawaian"
          required
          value={form.employment_type}
          onChange={(e) => setField("employment_type", e.target.value)}
        >
          <option value="permanent">Tetap (Permanent)</option>
          <option value="contract">Kontrak (Contract)</option>
          <option value="probation">Probation</option>
          <option value="intern">Magang (Intern)</option>
        </SelectInputField>

        <SelectInputField
          label="Status Kepegawaian"
          required
          value={form.employment_status}
          onChange={(e) => setField("employment_status", e.target.value)}
        >
          <option value="active">Aktif</option>
          <option value="on_leave">Sedang Cuti</option>
          <option value="resigned">Resign</option>
          <option value="terminated">Diberhentikan</option>
        </SelectInputField>

        <TextInputField
          label="Gaji Pokok (IDR)"
          type="number"
          min={0}
          required
          value={form.base_salary}
          onChange={(e) => setField("base_salary", e.target.value)}
          error={errors.base_salary?.[0]}
        />

        <SelectInputField
          label="Status PTKP (PPh21)"
          required
          value={form.ptkp_status}
          onChange={(e) => setField("ptkp_status", e.target.value)}
        >
          {["TK/0", "TK/1", "TK/2", "TK/3", "K/0", "K/1", "K/2", "K/3"].map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </SelectInputField>

        <TextInputField
          label={isEdit ? "NIK KTP (kosongkan jika tidak diubah)" : "NIK KTP"}
          value={form.national_id}
          onChange={(e) => setField("national_id", e.target.value)}
          placeholder={isEdit ? employee?.national_id_masked ?? "" : "3174..."}
        />
        <TextInputField
          label={isEdit ? "NPWP (kosongkan jika tidak diubah)" : "NPWP"}
          value={form.npwp}
          onChange={(e) => setField("npwp", e.target.value)}
          placeholder={isEdit ? employee?.npwp_masked ?? "" : "09.xxx..."}
        />

        <TextInputField
          label="Nama Bank"
          value={form.bank_name}
          onChange={(e) => setField("bank_name", e.target.value)}
        />
        <TextInputField
          label={isEdit ? "No. Rekening (kosongkan jika tidak diubah)" : "No. Rekening"}
          value={form.bank_account}
          onChange={(e) => setField("bank_account", e.target.value)}
          placeholder={isEdit ? employee?.bank_account_masked ?? "" : "5210..."}
        />

        <TextAreaField
          label="Alamat"
          className="sm:col-span-2"
          value={form.address}
          onChange={(e) => setField("address", e.target.value)}
        />

        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
          <Button type="button" appearance="outline" onPress={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" isDisabled={mutation.isPending}>
            {mutation.isPending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Karyawan"}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
