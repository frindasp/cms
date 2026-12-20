"use client";

import { UserActivityTable } from "@/components/user-activity-table";
import { useTranslation } from "@/components/language-provider";

export default function GlobalActivityPage() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t.activity.title}</h1>
        <p className="text-muted-foreground">
          {t.activity.subtitle}
        </p>
      </div>

      <UserActivityTable pageSize={20} />
    </div>
  );
}
