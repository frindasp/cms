"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, FileText, Languages, Loader2, Pencil } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Separator } from "@workspace/ui/components/separator"
import { Switch } from "@workspace/ui/components/switch"
import { useTranslation } from "@/components/language-provider"
import { RichTextEditor } from "@/components/rich-text-editor"
import { byLanguage, type Bio } from "@/lib/bilingual"
import { readCv } from "@/lib/cv-read"
import { writeCv } from "@/lib/cv-write"
import { translateHtml } from "@/lib/translate"
import { uploadCv } from "@/lib/upload-cv"
import { CvUpload } from "./cv-upload"

export interface AboutItem {
  id: string
  email: string
  location: string
  content: string
  contentIndonesian: string | null
  cvEnglish: string | null
  cvIndonesian: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

const other = { en: "id", id: "en" } as const

/** Leave out `item` to add a new entry. */
export function AboutForm({ item }: { item?: AboutItem }) {
  const { t } = useTranslation()
  const router = useRouter()
  const queryClient = useQueryClient()
  const back = item ? `/admin/about/${item.id}` : "/admin/about"
  const [email, setEmail] = useState(item?.email ?? "")
  const [location, setLocation] = useState(
    item?.location ?? "Jakarta, Indonesia"
  )
  const [content, setContent] = useState(
    byLanguage(
      item ?? {
        content: "",
        contentIndonesian: null,
        cvEnglish: null,
        cvIndonesian: null,
      }
    )
  )
  /** Text of a CV being edited. It becomes the PDF when the form is saved. */
  const [cvDrafts, setCvDrafts] = useState<
    Partial<Record<"en" | "id", string>>
  >({})
  const [isActive, setIsActive] = useState(item?.isActive ?? true)

  const update = (key: "en" | "id", change: Partial<Bio>) =>
    setContent((prev) => ({ ...prev, [key]: { ...prev[key], ...change } }))

  const setCvDraft = (key: "en" | "id", html?: string) =>
    setCvDrafts((prev) => ({ ...prev, [key]: html }))

  const translate = useMutation({
    mutationFn: async ({ to, cv }: { to: "en" | "id"; cv?: boolean }) => {
      const from = content[other[to]]
      let started = 0
      // On a CV the contact lines (centred), the name and the companies stay as they are.
      const skip = cv ? 'h1, h3, [style*="center"]' : undefined
      const html = await translateHtml(
        cv ? await readCv(from.cv) : from.html,
        other[to],
        to,
        skip,
        ({ step, done, total }) => {
          if (step === "translate") {
            const title = t.about.translating
              .replace("{done}", String(done))
              .replace("{total}", String(total))
            toast.loading(title, { id: "translate", description: undefined })
            return
          }
          started ||= Date.now()
          const elapsed = (Date.now() - started) / 1000
          const mb = (bytes: number) => (bytes / 1e6).toFixed(1)
          const left =
            elapsed > 1 && done
              ? Math.ceil((elapsed * (total - done)) / done)
              : null
          toast.loading(
            `${t.about.downloadingModel} ${Math.floor((done / total) * 100)}%`,
            {
              id: "translate",
              description: `${mb(done)} / ${mb(total)} MB${left === null ? "" : ` · ${t.about.timeLeft.replace("{time}", `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`)}`}`,
            }
          )
        }
      )
      if (cv) setCvDraft(to, html)
      else update(to, { html })
    },
    onMutate: () =>
      toast.loading(t.about.translatePreparing, {
        id: "translate",
        description: undefined,
      }),
    onSuccess: () =>
      toast.success(t.about.translated, {
        id: "translate",
        description: undefined,
      }),
    onError: (err) => {
      console.error(err)
      toast.error(t.about.translateError, {
        id: "translate",
        description: undefined,
      })
    },
  })

  const openCv = useMutation({
    mutationFn: async (key: "en" | "id") =>
      setCvDraft(key, await readCv(content[key].cv)),
    onError: (err) => {
      console.error(err)
      toast.error(t.about.cvReadError)
    },
  })

  const previewCv = useMutation({
    mutationFn: async (key: "en" | "id") =>
      window.open(URL.createObjectURL(await writeCv(cvDrafts[key]!, key))),
    onError: (err) => {
      console.error(err)
      toast.error(t.about.cvWriteError)
    },
  })

  const save = useMutation({
    mutationFn: async () => {
      const next = { ...content }
      for (const key of ["en", "id"] as const) {
        const draft = cvDrafts[key]
        if (!draft) continue
        const pdf = await writeCv(draft, key).catch((err) => {
          console.error(err)
          throw new Error(t.about.cvWriteError)
        })
        next[key] = {
          ...next[key],
          cv: await uploadCv(pdf, key).catch(() => {
            throw new Error(t.about.cvError)
          }),
        }
      }
      const res = await fetch("/api/about", {
        method: item ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item?.id,
          email,
          location,
          content: next.en.html,
          contentIndonesian: next.id.html,
          cvEnglish: next.en.cv,
          cvIndonesian: next.id.cv,
          isActive,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        throw new Error(err?.error || t.about.saveError)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about-list"] })
      toast.success(item ? t.about.updated : t.about.added)
      router.push(back)
      router.refresh()
    },
    onError: (err) => toast.error(err.message),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href={back} aria-label={t.about.title}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {item ? t.about.editTitle : t.about.addTitle}
          </h1>
          <p className="text-sm text-muted-foreground">{t.about.formDesc}</p>
        </div>
      </div>

      <Separator />

      <form onSubmit={submit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="about-email">{t.about.publicEmail}</Label>
            <Input
              id="about-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="about-location">{t.about.location}</Label>
            <Input
              id="about-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>
          {(
            [
              ["id", t.about.contentId],
              ["en", t.about.contentEn],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label asChild>
                  <span>{label}</span>
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={translate.isPending || !content[other[key]].html}
                  onClick={() => translate.mutate({ to: key })}
                >
                  {translate.isPending &&
                  translate.variables.to === key &&
                  !translate.variables.cv ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : (
                    <Languages className="mr-1.5 h-4 w-4" />
                  )}
                  {key === "id" ? t.about.translateToId : t.about.translateToEn}
                </Button>
              </div>
              <RichTextEditor
                label={label}
                lang={key}
                value={content[key].html}
                placeholder={
                  key === "id" ? t.about.contentIdPlaceholder : undefined
                }
                onChange={(html) => update(key, { html })}
                className="flex-1 sm:max-h-[32rem]"
              />
              <CvUpload
                label={key === "id" ? t.about.cvUploadId : t.about.cvUploadEn}
                lang={key}
                value={content[key].cv}
                onChange={(cv) => {
                  update(key, { cv })
                  setCvDraft(key)
                }}
              >
                {cvDrafts[key] !== undefined ? null : content[key].cv ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={openCv.isPending}
                    onClick={() => openCv.mutate(key)}
                  >
                    {openCv.isPending && openCv.variables === key ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Pencil className="mr-1.5 h-4 w-4" />
                    )}
                    {t.about.cvEdit}
                  </Button>
                ) : content[other[key]].cv ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={translate.isPending}
                    onClick={() => translate.mutate({ to: key, cv: true })}
                  >
                    {translate.isPending &&
                    translate.variables.to === key &&
                    translate.variables.cv ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Languages className="mr-1.5 h-4 w-4" />
                    )}
                    {key === "id"
                      ? t.about.cvTranslateToId
                      : t.about.cvTranslateToEn}
                  </Button>
                ) : null}
              </CvUpload>
            </div>
          ))}
        </div>
        {(
          [
            ["id", t.about.cvContentId],
            ["en", t.about.cvContentEn],
          ] as const
        ).map(
          ([key, label]) =>
            cvDrafts[key] !== undefined && (
              <section key={key} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-medium">{label}</h2>
                    <p className="text-sm text-muted-foreground">
                      {t.about.cvContentHint}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={previewCv.isPending || !cvDrafts[key]}
                      onClick={() => previewCv.mutate(key)}
                    >
                      <FileText className="mr-1.5 h-4 w-4" />
                      {t.about.cvPreview}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCvDraft(key)}
                    >
                      {t.about.cvDiscard}
                    </Button>
                  </div>
                </div>
                <RichTextEditor
                  label={label}
                  lang={key}
                  value={cvDrafts[key]}
                  onChange={(html) => setCvDraft(key, html)}
                  className="max-h-[80dvh]"
                />
              </section>
            )
        )}
        <div className="flex items-center justify-between">
          <Label htmlFor="about-active">{t.about.activeLabel}</Label>
          <Switch
            id="about-active"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" asChild>
            <Link href={back}>{t.common.cancel}</Link>
          </Button>
          <Button
            type="submit"
            disabled={save.isPending || translate.isPending || !content.en.html}
          >
            {save.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {t.common.save}
          </Button>
        </div>
      </form>
    </div>
  )
}
