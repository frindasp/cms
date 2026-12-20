"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Database, MoreHorizontal, Edit, Trash, ExternalLink, Activity } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "sonner";

import { Button } from "@workspace/ui/components/button";
import { DataTable } from "@/components/data-table";
import { useTranslation } from "@/components/language-provider";
import { CountdownProgress } from "@/components/countdown-progress";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@workspace/ui/components/dropdown-menu";
import { APP_ROUTES, API_ROUTES } from "@/lib/constants";
import { ColumnDef } from "@tanstack/react-table";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog";

interface BackupConfigItem {
  id: string;
  name: string;
  databaseType: string;
  host: string;
  databaseName: string;
}

export default function BackupListPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ data: BackupConfigItem[]; total: number }>({
    queryKey: ["backup-configs", page],
    queryFn: async () => {
      const res = await fetch(`${API_ROUTES.BACKUP}?page=${page}&limit=10`);
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_ROUTES.BACKUP}/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["backup-configs"] });
      toast.success("Configuration deleted successfully");
      setDeleteId(null);
    },
    onError: (error: Error) => {
      toast.error("Delete failed", { description: error.message });
      setDeleteId(null);
    },
  });

  const testMutation = useMutation({
    mutationFn: async (config: BackupConfigItem) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      try {
        const res = await fetch(`${API_ROUTES.BACKUP}/${config.id}/test`, {
          method: "POST",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const data = await res.json();
        // The API doesn't return data.success, it just returns a 200 plain object or 400 { error }
        if (!res.ok) throw new Error(data.error || "Connection failed");
        return { response: data, config };
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          throw new Error("Connection testing timed out after 20 seconds.");
        }
        throw err;
      }
    },
    onSuccess: (data) => {
      toast.success(`Connected to ${data.config.databaseName} (${data.config.databaseType})`, { 
        description: data.response?.message || "Connection test successful." 
      });
    },
    onError: (error: Error, config: BackupConfigItem) => {
      toast.error(`Failed connecting to ${config.databaseName} (${config.databaseType})`, { 
        description: error.message 
      });
    },
  });

  const columns: ColumnDef<BackupConfigItem>[] = [
    {
      id: "actions",
      cell: ({ row }) => {
        const config = row.original;
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem asChild>
                  <Link href={APP_ROUTES.ADMIN.BACKUP.EDIT.replace("[id]", config.id)} className="flex items-center">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    toast.loading(`Testing ${config.databaseName} (${config.databaseType})`, { 
                      id: `test-${config.id}`,
                      description: <CountdownProgress initialCount={20} text="Checking database connection..." />
                    });
                    testMutation.mutate(config, {
                      onSettled: () => toast.dismiss(`test-${config.id}`)
                    });
                  }}
                  className="cursor-pointer"
                >
                  <Activity className="mr-2 h-4 w-4" />
                  Test Connection
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setDeleteId(config.id)}
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
    {
      accessorKey: "name",
      header: t.backup.name,
      cell: ({ row }) => (
        <div className="flex items-center gap-2 font-medium">
          <Database className="h-4 w-4 text-muted-foreground" />
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "databaseType",
      header: t.backup.type,
    },
    {
      accessorKey: "host",
      header: t.backup.host,
      cell: ({ row }) => (
        <div 
          className="max-w-[200px] sm:max-w-[300px] md:max-w-[400px] lg:max-w-[500px] truncate" 
          title={row.getValue("host")}
        >
          {row.getValue("host")}
        </div>
      ),
    },
    {
      accessorKey: "databaseName",
      header: t.backup.databaseBucket,
      cell: ({ row }) => (
        <div 
          className="max-w-[150px] sm:max-w-[200px] md:max-w-[250px] truncate" 
          title={row.getValue("databaseName")}
        >
          {row.getValue("databaseName")}
        </div>
      ),
    },
  ];


  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.backup.title}</h2>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href={APP_ROUTES.ADMIN.BACKUP.CREATE}>
              <Plus className="mr-2 h-4 w-4" />
              {t.backup.newConfig}
            </Link>
          </Button>
        </div>
      </div>
      
      <DataTable
        columns={columns}
        data={data?.data || []}
        pageIndex={page}
        pageSize={10}
        totalCount={data?.total || 0}
        onPageChange={setPage}
        isLoading={isLoading}
        onRowClick={(row) => {
          let url = APP_ROUTES.ADMIN.BACKUP.DETAIL.replace("[id]", row.id);
          if (row.databaseType === "SUPABASE" && row.databaseName.includes('/')) {
            const schema = row.databaseName.split('/')[1] || 'public';
            url = `/admin/backup/${row.id}/schemas/${schema}`;
          }
          window.open(url, '_blank');
        }}
      />


      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.backup.confirmDeleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              database backup configuration.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              {t.common.delete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
