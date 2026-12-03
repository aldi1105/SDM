"use client";

import { TextInputField } from "@/components/hr/form-fields";
import { Badge } from "@/components/tailgrids/core/badge";
import { Button } from "@/components/tailgrids/core/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/tailgrids/core/card";
import { useAuth } from "@/contexts/auth-context";
import { apiRequest, ApiClientError } from "@/lib/api-client";
import React, { useState } from "react";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi kata sandi baru tidak cocok");
      return;
    }
    setSaving(true);
    try {
      await apiRequest<null>("/auth/password", {
        method: "PUT",
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      toast.success("Kata sandi berhasil diperbarui");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal mengubah kata sandi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 space-y-5 px-2 lg:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Profil &amp; Keamanan Akun</h1>
        <p className="text-sm text-text-tertiary">Informasi akun aktif, peran RBAC, dan pembaruan kata sandi.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Informasi Pengguna</CardTitle>
              <CardDescription className="text-xs">Identitas login &amp; tautan data kepegawaian</CardDescription>
            </div>
            <Badge color="primary">{user?.role_name}</Badge>
          </CardHeader>

          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-text-tertiary">Nama Lengkap</p>
              <p className="font-medium text-text-primary">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs text-text-tertiary">Email</p>
              <p className="font-medium text-text-primary">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-text-tertiary">Username</p>
              <p className="font-medium text-text-primary">{user?.username}</p>
            </div>
            <div>
              <p className="text-xs text-text-tertiary">Kode Karyawan</p>
              <p className="font-medium text-text-primary">{user?.employee_code || "Tidak tertaut"}</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-text-tertiary">
              Hak Akses Aktif ({user?.permissions.length ?? 0})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {user?.permissions.map((perm) => (
                <Badge key={perm} size="sm" color="gray">
                  {perm}
                </Badge>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="mb-4">
            <div>
              <CardTitle>Ubah Kata Sandi</CardTitle>
              <CardDescription className="text-xs">Minimal 8 karakter untuk keamanan akun</CardDescription>
            </div>
          </CardHeader>

          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <TextInputField
              label="Kata Sandi Saat Ini"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <TextInputField
              label="Kata Sandi Baru"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <TextInputField
              label="Konfirmasi Kata Sandi Baru"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" className="w-full" isDisabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
