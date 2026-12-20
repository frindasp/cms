"use client";

import { useRouter, useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BackupForm, BackupSubmitValues } from "@/components/backup-form";
import { APP_ROUTES, API_ROUTES } from "@/lib/constants";
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@workspace/ui/components/card";
import { useTranslation } from "@/components/language-provider";

export default function BackupEditPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: config, isLoading: isFetching } = useQuery({
    queryKey: ["backup-config", id],
    queryFn: async () => {
      const res = await fetch(`${API_ROUTES.BACKUP}/${id}`);
      const json = await res.json();
      return json.data;
    },
  });

  const onSubmit = async (values: BackupSubmitValues) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_ROUTES.BACKUP}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update configuration");
      }

      router.push(APP_ROUTES.ADMIN.BACKUP.INDEX);
      router.refresh();
    } catch (err) {
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isFetching) return <div className="p-8">{t.backup.loadingConfig}</div>;
  if (!config) return <div className="p-8">{t.backup.configNotFound}</div>;

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-8rem)] space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.backup.editTitle}</h2>
      </div>
      <Card className="w-full flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>{config.name}</CardTitle>
          <CardDescription>
            {t.backup.editDesc}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <BackupForm 
            initialData={config} 
            onSubmit={onSubmit} 
            isLoading={isSubmitting} 
          />
        </CardContent>
      </Card>
    </div>
  );
}
