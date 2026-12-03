"use client";

import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/tailgrids/core/button";
import { Card } from "@/components/tailgrids/core/card";
import { Input } from "@/components/tailgrids/core/input";
import { ApiClientError } from "@/lib/api-client";
import React, { useState } from "react";
import { toast } from "sonner";

const DEMO_ACCOUNTS = [
  { label: "Super Admin", email: "admin@sdmpro.id", role: "Akses penuh & RBAC" },
  { label: "HR Manager", email: "hr@sdmpro.id", role: "Karyawan, Cuti, Absensi" },
  { label: "Payroll Officer", email: "payroll@sdmpro.id", role: "Periode & Hitung Gaji" },
  { label: "Dept Manager", email: "manager@sdmpro.id", role: "Approval Cuti & Lembur" },
  { label: "Employee", email: "ayu@sdmpro.id", role: "Self-service & Slip Gaji" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("admin@sdmpro.id");
  const [password, setPassword] = useState("Admin123!");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await login(identifier, password);
      toast.success("Berhasil masuk ke SDM Pro");
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Gagal terhubung ke server API";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-full min-h-screen items-center justify-center overflow-y-auto bg-background-gray-secondary_alt_2 p-4">
      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-500 text-sm font-bold text-white-100">
                SP
              </span>
              <div>
                <h1 className="text-lg font-bold text-text-primary">SDM Pro</h1>
                <p className="text-xs text-text-tertiary">Enterprise HRIS &amp; Payroll</p>
              </div>
            </div>

            <h2 className="mt-6 text-base font-semibold text-text-primary">
              Akun Demo Uji Coba RBAC
            </h2>
            <p className="mt-1 text-xs text-text-tertiary">
              Klik salah satu akun di bawah untuk mengisi kredensial otomatis (password:{" "}
              <code className="font-semibold text-text-primary">Admin123!</code>).
            </p>

            <div className="mt-4 space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setIdentifier(acc.email);
                    setPassword("Admin123!");
                  }}
                  className="flex w-full items-center justify-between rounded-lg border border-card-border bg-background-gray-primary px-3 py-2 text-left transition-colors hover:border-primary-500"
                >
                  <div>
                    <p className="text-xs font-semibold text-text-primary">{acc.label}</p>
                    <p className="text-[11px] text-text-tertiary">{acc.email}</p>
                  </div>
                  <span className="text-[11px] font-medium text-primary-500">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-[11px] text-text-tertiary">
            Backend: Native PHP 8.2 PDO · JWT HS256 + Refresh Token · AES-256-GCM PII Encryption
          </p>
        </Card>

        <Card className="flex flex-col justify-center p-8 lg:col-span-7">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text-primary">Masuk ke Sistem</h2>
            <p className="mt-1 text-sm text-text-tertiary">
              Gunakan email atau username perusahaan Anda untuk mengakses portal SDM &amp; Payroll.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-lg border border-error-500/40 bg-error-500/10 px-4 py-3 text-xs font-medium text-error-500">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="identifier" className="text-xs font-medium text-text-primary">
                Email atau Username
              </label>
              <Input
                id="identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@sdmpro.id"
                className="w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-medium text-text-primary">
                Kata Sandi
              </label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full"
              />
            </div>

            <Button type="submit" size="lg" className="mt-2 w-full" isDisabled={submitting}>
              {submitting ? "Memverifikasi..." : "Masuk"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
