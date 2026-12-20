"use client";

import { DateHover } from "@/components/date-hover";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "@/components/data-table";
import { ColumnDef } from "@tanstack/react-table";

type WebhookEmail = {
  id: string;
  from: string | null;
  to: string | null;
  subject: string | null;
  createdAt: string;
};

import { Button } from "@workspace/ui/components/button";
import { Eye } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/components/language-provider";

export default function ReceivedEmailsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const limit = 10;

  const columns: ColumnDef<WebhookEmail>[] = [
    {
      id: "actions",
      cell: ({ row }) => {
        const email = row.original;
        return (
          <Link href={`/admin/resend/received/${email.id}`}>
            <Button variant="ghost" size="icon">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        );
      },
    },
    {
      accessorKey: "from",
      header: t.resend.from,
    },
    {
      accessorKey: "subject",
      header: t.resend.subject,
    },
    {
      accessorKey: "createdAt",
      header: t.resend.receivedAt,
      cell: ({ row }) => {
        return <DateHover date={row.getValue("createdAt")}>{new Date(row.getValue("createdAt")).toLocaleString()}</DateHover>;
      },
    },
  ];

  const { data, isLoading } = useQuery({
    queryKey: ["received-emails", page],
    queryFn: async () => {
      const res = await fetch(`/api/resend/received?page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error(t.resend.fetchReceivedError);
      return res.json();
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.resend.receivedTitle}</h1>
          <p className="text-muted-foreground">
            {t.resend.receivedSubtitle}
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        pageIndex={page}
        pageSize={limit}
        totalCount={data?.total || 0}
        onPageChange={setPage}
        isLoading={isLoading}
      />
    </div>
  );
}
