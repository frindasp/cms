"use client";

import { DateHover } from "@/components/date-hover";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DataTable } from "@/components/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { RefreshCcw } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog";
import { useTranslation } from "@/components/language-provider";

type SentEmail = {
  id: string;
  to: string[];
  from: string;
  created_at: string;
  subject: string;
  last_event: string;
};

export default function SentEmailsPage() {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSyncOpen, setIsSyncOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["sent-emails"],
    queryFn: async () => {
      const res = await fetch(`/api/resend/emails`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t.resend.fetchSentError);
      }
      return res.json();
    },
  });

  const filteredData = (data?.data || []).filter((email: SentEmail) => {
    if (!startDate && !endDate) return true;
    const emailDate = new Date(email.created_at).getTime();
    const start = startDate ? new Date(startDate).getTime() : 0;
    const end = endDate ? new Date(endDate).getTime() : Infinity;
    // adding one day to end date to include the whole day
    return emailDate >= start && emailDate <= end + 86400000;
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      // Dummy sync API call to equate Resend with local DB
      const res = await fetch("/api/resend/emails/sync", {
        method: "POST",
        body: JSON.stringify({ startDate, endDate }),
      });
      if (!res.ok) throw new Error(t.resend.syncFailed);
      return res.json();
    },
    onSuccess: () => {
      setIsSyncOpen(false);
      alert(t.resend.syncSuccess);
    }
  });

  const handleOpenSync = () => {
    setIsSyncOpen(true);
  };

  const columns: ColumnDef<SentEmail>[] = [
    {
      accessorKey: "subject",
      header: t.resend.subject,
      cell: ({ row }) => (
        <span className="font-medium text-foreground">
          {row.getValue("subject")}
        </span>
      ),
    },
    {
      accessorKey: "to",
      header: t.resend.recipient,
      cell: ({ row }) => {
        const to: string[] = row.getValue("to");
        return (
          <div className="flex flex-wrap gap-1">
            {to?.map((email) => (
              <span key={email} className="text-sm text-primary">
                {email}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "from",
      header: t.resend.sender,
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.getValue("from")}
        </span>
      ),
    },
    {
      accessorKey: "last_event",
      header: t.resend.status,
      cell: ({ row }) => {
        const status: string = row.getValue("last_event");
        const getVariant = (s: string) => {
          switch (s) {
            case "delivered": return "default";
            case "opened": return "secondary";
            case "bounced": 
            case "failed": return "destructive";
            default: return "outline";
          }
        };

        return (
          <Badge variant={getVariant(status)} className="capitalize">
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: t.resend.sentAt,
      cell: ({ row }) => <DateHover date={row.getValue("created_at")}>{new Date(row.getValue("created_at")).toLocaleString()}</DateHover>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.resend.sentTitle}</h1>
          <p className="text-muted-foreground">
            {t.resend.sentSubtitle}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 self-start sm:self-auto w-full sm:w-auto">
          <Input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full sm:w-auto"
          />
          <span className="text-muted-foreground hidden sm:inline">-</span>
          <Input 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full sm:w-auto"
          />
          <Button onClick={handleOpenSync} className="w-full sm:w-auto whitespace-nowrap">
            <RefreshCcw className="mr-2 h-4 w-4" />
            {t.resend.checkAndSync}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-md bg-destructive/15 p-4 text-sm text-destructive font-medium border border-destructive/20">
          {t.resend.errorPrefix}: {(error as Error).message}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredData}
          pageIndex={1}
          pageSize={filteredData.length || 10}
          totalCount={filteredData.length || 0}
          onPageChange={() => {}}
          isLoading={isLoading}
        />
      )}

      <Dialog open={isSyncOpen} onOpenChange={setIsSyncOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.resend.syncTitle}</DialogTitle>
            <DialogDescription>
              {t.resend.syncDesc}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              {t.resend.syncHint}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSyncOpen(false)}>{t.common.cancel}</Button>
            <Button 
              onClick={() => syncMutation.mutate()} 
              disabled={syncMutation.isPending}
            >
              {syncMutation.isPending ? t.resend.syncing : t.resend.syncNow}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
