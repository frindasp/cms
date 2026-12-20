"use client";

import { DateHover } from "@/components/date-hover";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DataTable } from "@/components/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { MoreHorizontal, Pencil, Plus, Trash, ShieldCheck } from "lucide-react";
import { UserForm } from "@/components/user-form";
import { Badge } from "@workspace/ui/components/badge";
import { UserAuthenticatorsDialog } from "@/components/user-authenticators-dialog";
import { useTranslation } from "@/components/language-provider";

type User = {
  id: string;
  name: string | null;
  email: string;
  role: {
    id: string;
    name: string;
  };
  UserImage?: {
    imageUrl: string;
  } | null;
  createdAt: string;
};

export default function UsersPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [securityUser, setSecurityUser] = useState<{ id: string; name: string | null } | null>(null);
  const limit = 10;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["users", page],
    queryFn: async () => {
      const res = await fetch(`/api/users?page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await fetch("/api/users", {
        method: "POST",
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || err.error || "Failed to create");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await fetch(`/api/users/${editingUser?.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || err.error || "Failed to update");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const columns: ColumnDef<User>[] = [
    {
      id: "actions",
      cell: ({ row }) => {
        const user = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setEditingUser(user)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSecurityUser({ id: user.id, name: user.name })}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Security Keys
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={() => {
                  if (confirm("Are you sure you want to delete this user?")) {
                    deleteMutation.mutate(user.id);
                  }
                }}
              >
                <Trash className="mr-2 h-4 w-4" />
                {t.common.delete}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
    {
      accessorKey: "name",
      header: t.users.name,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0 border text-xs font-semibold">
              {user.UserImage?.imageUrl ? (
                <img src={user.UserImage.imageUrl} alt={user.name || "Avatar"} className="h-full w-full object-cover" />
              ) : (
                user.name?.[0] || "U"
              )}
            </div>
            <Link
              href={`/admin/users/${user.id}`}
              className="hover:underline text-primary font-medium focus:outline-none"
            >
              {user.name || "N/A"}
            </Link>
          </div>
        );
      },
    },
    {
      accessorKey: "email",
      header: t.users.email,
    },
    {
      accessorKey: "role",
      header: t.users.role,
      cell: ({ row }) => {
        const role = row.original.role;
        return <Badge variant="outline">{role.name}</Badge>;
      },
    },
    {
      accessorKey: "createdAt",
      header: t.users.joined,
      cell: ({ row }) => <DateHover date={row.getValue("createdAt")}>{new Date(row.getValue("createdAt")).toLocaleDateString()}</DateHover>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.users.title}</h1>
          <p className="text-muted-foreground">
            {t.users.subtitle}
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t.users.addUser}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.users.addUser}</DialogTitle>
            </DialogHeader>
            <UserForm
              onSubmit={(values) => createMutation.mutateAsync(values)}
              isLoading={createMutation.isPending}
            />
          </DialogContent>
        </Dialog>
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

      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.users.editUser}</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <UserForm
              initialData={{
                ...editingUser,
                roleId: editingUser.role.id,
              }}
              onSubmit={(values) => updateMutation.mutateAsync(values)}
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      <UserAuthenticatorsDialog
        userId={securityUser?.id || null}
        userName={securityUser?.name || null}
        onClose={() => setSecurityUser(null)}
      />
    </div>
  );
}
