"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";
import { useTranslation } from "@/components/language-provider";

export function AlgoliaSyncButton() {
  const { t } = useTranslation();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/algolia/sync", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || t.algolia.syncFailed);
      }
      toast.success(t.algolia.syncSuccess.replace("{count}", String(json.count)));
    } catch (error) {
      toast.error(
        `${t.algolia.syncFailed}: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Button
      onClick={handleSync}
      disabled={isSyncing}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
      {isSyncing ? t.algolia.syncing : t.algolia.syncBtn}
    </Button>
  );
}
