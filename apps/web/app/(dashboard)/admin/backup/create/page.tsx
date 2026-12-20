"use client";

import { useRouter } from "next/navigation";
import { BackupForm, BackupSubmitValues } from "@/components/backup-form";
import { APP_ROUTES, API_ROUTES } from "@/lib/constants";
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@workspace/ui/components/card";
import { useTranslation } from "@/components/language-provider";

export default function BackupCreatePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (values: BackupSubmitValues) => {
    setIsLoading(true);
    try {
      const res = await fetch(API_ROUTES.BACKUP, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create configuration");
      }

      router.push(APP_ROUTES.ADMIN.BACKUP.INDEX);
      router.refresh();
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-4 overflow-hidden">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.backup.createTitle}</h2>
      </div>
      <Card className="w-full flex-1 min-h-0 flex flex-col">
        <CardHeader className="shrink-0">
          <CardTitle>{t.backup.configDetails}</CardTitle>
          <CardDescription>
            {t.backup.createDesc}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 min-h-0 flex flex-col">
          <BackupForm onSubmit={onSubmit} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
