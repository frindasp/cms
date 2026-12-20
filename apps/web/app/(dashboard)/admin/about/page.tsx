"use client";

import { DateHover } from "@/components/date-hover";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Plus,
  ArrowUpDown,
  Pencil,
  Trash2,
  Copy,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Switch } from "@workspace/ui/components/switch";
import { Badge } from "@workspace/ui/components/badge";
import { Textarea } from "@workspace/ui/components/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useTranslation } from "@/components/language-provider";

interface AboutItem {
  id: string;
  email: string;
  location: string;
  content: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminAboutPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"updatedAt" | "createdAt">("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AboutItem | null>(null);
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("Jakarta, Indonesia");
  const [content, setContent] = useState("");
  const [isActive, setIsActive] = useState(true);

  const { data: items = [], isLoading } = useQuery<AboutItem[]>({
    queryKey: ["about-list", search, sortBy, sortOrder],
    queryFn: async () => {
      const params = new URLSearchParams({
        search,
        sortBy,
        sortOrder,
      });
      const res = await fetch(`/api/about?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch about entries");
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: {
      id?: string;
      email: string;
      location: string;
      content: string;
      isActive: boolean;
    }) => {
      const method = payload.id ? "PATCH" : "POST";
      const res = await fetch("/api/about", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about-list"] });
      toast.success(editingItem ? "About diperbarui" : "About ditambahkan");
      setIsDialogOpen(false);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan");
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await fetch("/api/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about-list"] });
      toast.success("Status isActive diperbarui");
    },
    onError: () => {
      toast.error("Gagal memperbarui status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/about?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about-list"] });
      toast.success("About dihapus");
    },
    onError: () => {
      toast.error("Gagal menghapus");
    },
  });

  const handleSort = (field: "updatedAt" | "createdAt") => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const openCreate = () => {
    setEditingItem(null);
    setEmail("");
    setLocation("Jakarta, Indonesia");
    setContent("");
    setIsActive(true);
    setIsDialogOpen(true);
  };

  const openEdit = (item: AboutItem) => {
    setEditingItem(item);
    setEmail(item.email);
    setLocation(item.location);
    setContent(item.content);
    setIsActive(item.isActive);
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      ...(editingItem ? { id: editingItem.id } : {}),
      email,
      location,
      content,
      isActive,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {t.about.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t.about.subtitle}
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          {t.about.addAbout}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.about.searchPlaceholder}
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Actions</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("createdAt")}
                  className="-ml-3 h-8 gap-1"
                >
                  Created At
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("updatedAt")}
                  className="-ml-3 h-8 gap-1"
                >
                  Updated At
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-8 text-muted-foreground"
                >
                  Tidak ada data About ditemukan.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={saveMutation.isPending}
                        onClick={() =>
                          saveMutation.mutate({
                            email: item.email,
                            location: item.location,
                            content: item.content,
                            isActive: false,
                          })
                        }
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => deleteMutation.mutate(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={Boolean(item.isActive)}
                        disabled={toggleActiveMutation.isPending}
                        onCheckedChange={(checked) =>
                          toggleActiveMutation.mutate({
                            id: item.id,
                            isActive: checked,
                          })
                        }
                      />
                      <Badge variant={item.isActive ? "default" : "secondary"}>
                        {item.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{item.email}</TableCell>
                  <TableCell>{item.location}</TableCell>
                  <TableCell className="max-w-[240px]">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="truncate text-muted-foreground">
                            {item.content.replace(/<[^>]+>/g, "")}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p className="text-xs">
                            {item.content.replace(/<[^>]+>/g, "")}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    <DateHover date={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</DateHover>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    <DateHover date={item.updatedAt}>{new Date(item.updatedAt).toLocaleString()}</DateHover>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit About" : "Add About"}
            </DialogTitle>
            <DialogDescription>
              Isi detail kontak, lokasi, dan konten bio About.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="about-email">Public Email</Label>
              <Input
                id="about-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="about-location">Location</Label>
              <Input
                id="about-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="about-content">Bio / Content</Label>
              <Textarea
                id="about-content"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="about-active">Active (tampil di portfolio)</Label>
              <Switch
                id="about-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
