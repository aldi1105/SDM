import Providers from "@/app/providers";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | SDM Pro — HR & Payroll",
    default: "SDM Pro — Sistem HR & Payroll Terpadu",
  },
  description:
    "Aplikasi HRIS, Absensi, Cuti, Lembur, Penggajian (Payroll), dan RBAC Audit Trail berbasis API PHP PDO & Next.js.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      suppressHydrationWarning
      lang="id"
      className="h-full overflow-hidden antialiased"
    >
      <body className="h-full overflow-hidden bg-background-gray-secondary_alt_2">
        <ThemeProvider attribute={["class", "data-theme"]} defaultTheme="light" enableSystem={false}>
          <Providers>{children}</Providers>
        </ThemeProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
