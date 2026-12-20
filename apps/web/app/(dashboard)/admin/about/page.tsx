"use client";

import { DateHover } from "@/components/date-hover";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { Switch } from "@workspace/ui/components/switch";
import { Badge } from "@workspace/ui/components/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useTranslation } from "@/components/language-provider";
import { byLanguage } from "@/lib/bilingual";
import type { AboutItem } from "./about-form";
import { CvViewer } from "./cv-viewer";

export default function AdminAboutPage() {
  const { lang, t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"updatedAt" | "createdAt">("updatedAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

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

  const duplicateMutation = useMutation({
    mutationFn: async ({ email, location, content, contentIndonesian, cvEnglish, cvIndonesian }: AboutItem) => {
      const res = await fetch("/api/about", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, location, content, contentIndonesian, cvEnglish, cvIndonesian, isActive: false }),
      });
      if (!res.ok) throw new Error("Failed to duplicate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about-list"] });
      toast.success(t.about.added);
    },
    onError: () => toast.error(t.about.saveError),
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
      toast.success(t.about.statusUpdated);
    },
    onError: () => {
      toast.error(t.about.statusError);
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
      toast.success(t.about.deleted);
    },
    onError: () => {
      toast.error(t.about.deleteError);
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

  const date = (value: string) => (
    <DateHover date={value}>{new Date(value).toLocaleString(lang === "id" ? "id-ID" : "en-US")}</DateHover>
  );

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
        <Button asChild className="gap-2">
          <Link href="/admin/about/new">
            <Plus className="h-4 w-4" />
            {t.about.addAbout}
          </Link>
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
              <TableHead>{t.common.actions}</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>{t.about.location}</TableHead>
              <TableHead>{t.about.contentEn}</TableHead>
              <TableHead>{t.about.contentId}</TableHead>
              <TableHead>{t.about.cvEn}</TableHead>
              <TableHead>{t.about.cvId}</TableHead>
              <TableHead>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("createdAt")}
                  className="-ml-3 h-8 gap-1"
                >
                  {t.about.createdAt}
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
                  {t.about.updatedAt}
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="text-center py-8 text-muted-foreground"
                >
                  {t.about.empty}
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const content = byLanguage(item);
                const enText = content.en.html.replace(/<[^>]+>/g, " ").trim();
                const idText = content.id.html.replace(/<[^>]+>/g, " ").trim();
                return (
                  <TableRow
                    key={item.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/admin/about/${item.id}`)}
                  >
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="ghost" asChild>
                          <Link href={`/admin/about/${item.id}/edit`} aria-label={t.common.edit}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={t.about.duplicate}
                          disabled={duplicateMutation.isPending}
                          onClick={() => duplicateMutation.mutate(item)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          aria-label={t.common.delete}
                          onClick={() => deleteMutation.mutate(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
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
                          {item.isActive ? t.about.active : t.about.inactive}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      <Link href={`/admin/about/${item.id}`} className="hover:underline">
                        {item.email}
                      </Link>
                    </TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell className="max-w-[200px]">
                      {enText ? (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate text-muted-foreground">
                                {enText}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">{enText}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      {idText ? (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="truncate text-muted-foreground">
                                {idText}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">{idText}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()} className="whitespace-nowrap">
                      {content.en.cv ? (
                        <CvViewer content={content} lang="en" />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()} className="whitespace-nowrap">
                      {content.id.cv ? (
                        <CvViewer content={content} lang="id" />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {date(item.createdAt)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {date(item.updatedAt)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
