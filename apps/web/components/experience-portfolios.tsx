"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ExternalLink, FolderOpen, Unlink } from "lucide-react"
import { toast } from "sonner"
import { useTranslation } from "@/components/language-provider"
import { Button } from "@workspace/ui/components/button"
import { Combobox } from "@workspace/ui/components/combobox"

export interface LinkedPortfolio {
  id: string
  title: string
  description?: string | null
  images: { url: string; isLogo: boolean }[]
}

interface PortfolioOption extends LinkedPortfolio {
  experience?: { id: string; company: string } | null
}

interface ExperiencePortfoliosProps<T extends LinkedPortfolio> {
  experienceId: string
  company: string
  portfolios: T[]
  onChange: (portfolios: T[]) => void
  /** Extra buttons at the end of a row. */
  renderActions?: (portfolio: T) => ReactNode
}

/** Links existing portfolios to an experience. Each change is saved at once, like the image uploader. */
export function ExperiencePortfolios<T extends LinkedPortfolio>({
  experienceId,
  company,
  portfolios,
  onChange,
  renderActions,
}: ExperiencePortfoliosProps<T>) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()

  const { data: all = [] } = useQuery<PortfolioOption[]>({
    queryKey: ["portfolios"],
    queryFn: async () => {
      const res = await fetch("/api/portfolios")
      if (!res.ok) throw new Error("Failed to fetch")
      return res.json()
    },
  })

  const { mutate: setRelation, isPending } = useMutation({
    mutationFn: async ({ id, linked }: { id: string; linked: boolean }) => {
      const res = await fetch(`/api/portfolios/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experienceId: linked ? experienceId : null }),
      })
      if (!res.ok) throw new Error("Failed to save relation")
      return { saved: (await res.json()) as T, linked }
    },
    onSuccess: ({ saved, linked }) => {
      const others = portfolios.filter((p) => p.id !== saved.id)
      onChange(linked ? [...others, saved] : others)
      queryClient.invalidateQueries({ queryKey: ["portfolios"] })
    },
    onError: () => toast.error(t.experiences.relationError),
  })

  const options = all
    .filter((p) => !portfolios.some((linked) => linked.id === p.id))
    .map((p) => ({
      value: p.id,
      // A portfolio has one experience, so show where it would be moved from.
      label:
        p.experience && p.experience.id !== experienceId ? `${p.title} (${p.experience.company})` : p.title,
    }))

  return (
    <div className="space-y-3">
      <Combobox
        options={options}
        value=""
        onChange={(id) => setRelation({ id, linked: true })}
        placeholder={t.experiences.linkPortfolio}
        disabled={isPending}
      />

      {portfolios.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">{t.experiences.noPortfolioItems}</p>
          <p className="text-xs mt-1">{t.experiences.addProjectsAt.replace("{company}", company)}</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {portfolios.map((p) => {
            const cover = (p.images.find((img) => img.isLogo) ?? p.images[0])?.url
            return (
              <li
                key={p.id}
                className="flex items-center gap-3 rounded-md border border-border p-3 hover:bg-muted/50 transition-colors"
              >
                <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded bg-muted">
                  {cover ? (
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <FolderOpen className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate">{p.title}</p>
                  {p.description && (
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{p.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                    <Link href={`/admin/portfolios/${p.id}`} aria-label={p.title}>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={isPending}
                    title={t.experiences.unlinkPortfolio}
                    aria-label={`${t.experiences.unlinkPortfolio}: ${p.title}`}
                    onClick={() => setRelation({ id: p.id, linked: false })}
                  >
                    <Unlink className="w-3.5 h-3.5" />
                  </Button>
                  {renderActions?.(p)}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
