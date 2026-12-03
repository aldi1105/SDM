"use client";

import { TabContent, TabList, TabRoot, TabTrigger } from "@/components/tailgrids/core/tabs";
import { LeavesTab } from "./_components/leaves-tab";
import { OvertimeTab } from "./_components/overtime-tab";

export default function LeavesPage() {
  return (
    <div className="mt-6 space-y-5 px-2 lg:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Cuti &amp; Lembur</h1>
        <p className="text-sm text-text-tertiary">
          Pengelolaan saldo cuti tahunan, pengajuan cuti/lembur, dan persetujuan berjenjang.
        </p>
      </div>

      <TabRoot defaultValue="leaves" variant="minimal" className="border-0">
        <TabList>
          <TabTrigger value="leaves">Pengajuan Cuti</TabTrigger>
          <TabTrigger value="overtime">Pengajuan Lembur</TabTrigger>
        </TabList>

        <TabContent value="leaves" className="px-0">
          <LeavesTab />
        </TabContent>
        <TabContent value="overtime" className="px-0">
          <OvertimeTab />
        </TabContent>
      </TabRoot>
    </div>
  );
}
