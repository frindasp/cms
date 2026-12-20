"use client"

import { useRef, useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { toast } from "sonner"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@workspace/ui/components/alert-dialog"
import {
  FolderOpen,
  Loader2,
  Trash2,
  ExternalLink,
  Briefcase,
  Plus,
  Pencil,
  GripVertical,
} from "lucide-react"
import { Separator } from "@workspace/ui/components/separator"
import { cn } from "@workspace/ui/lib/utils"
import { useTranslation } from "@/components/language-provider"

interface Tag { id: string; name: string }
interface PortfolioImage { id: string; url: string; isLogo: boolean }
interface Portfolio {
  id: string
  title: string
  description?: string | null
  images: PortfolioImage[]
  tags: Tag[]
  order: number
  isPublished: boolean
  experience?: {
    id: string
    company: string
    role: string
  } | null
}

async function fetchPortfolios(): Promise<Portfolio[]> {
  const res = await fetch("/api/portfolios")
  if (!res.ok) throw new Error("Failed to fetch")
  return res.json()
}

export default function PortfoliosAdminPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const { data: portfolios = [], isLoading } = useQuery<Portfolio[]>({
    queryKey: ["portfolios"],
    queryFn: fetchPortfolios,
  })

  const { mutate: deletePortfolio, variables: deletingId } = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/portfolios/${id}`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["portfolios"] }),
  })

  const { mutate: saveOrder } = useMutation({
    mutationFn: async (items: Portfolio[]) => {
      const res = await fetch("/api/portfolios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: items.map((item) => item.id) }),
      })
      if (!res.ok) throw new Error("Failed to save order")
    },
    // Runs the saves one after another, so the last order wins.
    scope: { id: "portfolio-order" },
    onSuccess: () => toast.success(t.portfolios.orderSaved),
    onError: () => {
      toast.error(t.portfolios.orderFailed)
      queryClient.invalidateQueries({ queryKey: ["portfolios"] })
    },
  })

  const [draggingId, setDraggingId] = useState<string | null>(null)
  // The order before the drag, to restore when it is cancelled.
  const beforeDrag = useRef<Portfolio[] | null>(null)

  const move = (id: string, to: number) => {
    const next = [...portfolios]
    const from = next.findIndex((item) => item.id === id)
    if (from === -1 || from === to || to < 0 || to >= next.length) return
    next.splice(to, 0, ...next.splice(from, 1))
    queryClient.setQueryData(["portfolios"], next)
    return next
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    if (!draggingId) return
    const from = portfolios.findIndex((item) => item.id === draggingId)
    const { top, height } = e.currentTarget.getBoundingClientRect()
    // Swaps past the middle only; otherwise cards of different heights would flip back and forth.
    const pastMiddle = e.clientY > top + height / 2
    if (from < index ? pastMiddle : !pastMiddle) move(draggingId, index)
  }

  const handleDrop = (e: React.DragEvent) => {
    if (!draggingId) return
    e.preventDefault()
    if (portfolios.some((item, i) => item.id !== beforeDrag.current?.[i]?.id)) saveOrder(portfolios)
    beforeDrag.current = null
  }

  const handleDragEnd = () => {
    if (beforeDrag.current) queryClient.setQueryData(["portfolios"], beforeDrag.current)
    beforeDrag.current = null
    setDraggingId(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <FolderOpen className="h-7 w-7 text-primary" />
            {t.portfolios.title}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t.portfolios.subtitle} {" "}
            <Badge variant="secondary" className="text-xs">{portfolios.length} item</Badge>
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/portfolios/new">
            <Plus className="w-4 h-4 mr-1" />
            {t.portfolios.add}
          </Link>
        </Button>
      </div>

      <Separator />

      {portfolios.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FolderOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">{t.portfolios.empty}</p>
          <p className="text-xs mt-1">
            Klik tombol <strong>Tambah Portfolio</strong> untuk membuat item baru.
          </p>
        </div>
      ) : (
        <div
          className="space-y-3"
          onDragOver={(e) => draggingId && e.preventDefault()}
          onDrop={handleDrop}
        >
          {portfolios.map((item, index) => (
            <Card
              key={item.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move"
                queryClient.cancelQueries({ queryKey: ["portfolios"] })
                beforeDrag.current = portfolios
                setDraggingId(item.id)
              }}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={cn(
                "relative transition-colors hover:bg-muted/50",
                draggingId === item.id && "opacity-40"
              )}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    title={t.portfolios.reorder}
                    aria-label={`${item.title}: ${t.portfolios.reorder}`}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
                      e.preventDefault()
                      const next = move(item.id, index + (e.key === "ArrowUp" ? -1 : 1))
                      if (next) saveOrder(next)
                    }}
                    className="relative z-10 -ml-1 shrink-0 cursor-grab rounded p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {/* The link covers the whole card; the other controls sit above it. */}
                        <Link
                          href={`/admin/portfolios/${item.id}`}
                          draggable={false}
                          className="font-semibold text-sm after:absolute after:inset-0"
                        >
                          {item.title}
                        </Link>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <Badge
                        variant={item.isPublished ? "default" : "secondary"}
                        className="text-xs shrink-0"
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>

                    {item.experience && (
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                        <Briefcase className="w-3 h-3" />
                        <Link
                          href={`/admin/experiences/${item.experience.id}`}
                          draggable={false}
                          className="relative z-10 hover:text-foreground transition-colors hover:underline"
                        >
                          {item.experience.company} — {item.experience.role}
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <Link href={`/admin/portfolios/${item.id}/edit`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <Link href={`/admin/portfolios/${item.id}`}>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          disabled={deletingId === item.id}
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{t.portfolios.deleteTitle}</AlertDialogTitle>
                          <AlertDialogDescription>
                            {t.portfolios.deleteDesc.replace("{title}", item.title)}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t.common.cancel}</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deletePortfolio(item.id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            {t.common.delete}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
