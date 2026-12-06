"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";

export function AlgoliaSyncButton() {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/algolia/sync", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Sync failed");
      }
      toast.success(`Berhasil sync ${json.count} record ke Algolia`);
    } catch (error) {
      toast.error(
        `Sync gagal: ${error instanceof Error ? error.message : String(error)}`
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
      {isSyncing ? "Syncing..." : "Sync Search Index"}
    </Button>
  );
}
