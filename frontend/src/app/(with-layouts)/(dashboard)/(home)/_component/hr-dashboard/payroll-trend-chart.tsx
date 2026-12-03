"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/tailgrids/core/card";
import { ChartContainer, ChartTooltip } from "@/components/tailgrids/core/chart";
import type { DashboardSummary } from "@/types/hr";
import { formatIDR } from "@/utils/format-idr";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

export function PayrollTrendChart({
  data,
}: {
  data: DashboardSummary["payroll_trend"];
}) {
  return (
    <Card>
      <CardHeader className="mb-4">
        <div>
          <CardTitle>Tren Penggajian per Periode</CardTitle>
          <CardDescription className="text-xs">
            Perbandingan total gaji kotor (Gross) vs bersih (Net) yang dibayarkan
          </CardDescription>
        </div>
      </CardHeader>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-text-tertiary">
          Belum ada data periode payroll.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ChartContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period_code" tickLine={false} axisLine={false} />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}jt`}
              />
              <ChartTooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div className="rounded-lg border border-card-border bg-card-background p-3 shadow-md">
                      <p className="mb-1.5 text-xs font-semibold text-text-primary">{label}</p>
                      {payload.map((entry) => (
                        <p key={String(entry.dataKey)} className="text-xs text-text-secondary">
                          {entry.name}:{" "}
                          <span className="font-semibold text-text-primary">
                            {formatIDR(Number(entry.value ?? 0))}
                          </span>
                        </p>
                      ))}
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="total_gross"
                name="Total Gross"
                fill="var(--primary-300)"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="total_net"
                name="Total Net"
                fill="var(--primary-500)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </div>
      )}
    </Card>
  );
}
