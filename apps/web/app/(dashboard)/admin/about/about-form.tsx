"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Languages, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Switch } from "@workspace/ui/components/switch";
import { useTranslation } from "@/components/language-provider";
import { RichTextEditor } from "@/components/rich-text-editor";
import { joinLanguages, splitLanguages, type Bio } from "@/lib/bilingual";
import { translateHtml } from "@/lib/translate";
import { CvUpload } from "./cv-upload";

export interface AboutItem {
  id: string;
  email: string;
  location: string;
  content: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const other = { en: "id", id: "en" } as const;

interface AboutDialogProps {
  /** Leave out to add a new entry. */
  item?: AboutItem;
  onClose: () => void;
  onSaved?: () => void;
}

/** Mount it to open it, so the fields always start from `item`. */
export function AboutDialog({ item, onClose, onSaved }: AboutDialogProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState(item?.email ?? "");
  const [location, setLocation] = useState(item?.location ?? "Jakarta, Indonesia");
  const [content, setContent] = useState(splitLanguages(item?.content ?? ""));
  const [isActive, setIsActive] = useState(item?.isActive ?? true);

  const update = (key: "en" | "id", change: Partial<Bio>) =>
    setContent((prev) => ({ ...prev, [key]: { ...prev[key], ...change } }));

  const translate = useMutation({
    mutationFn: async (to: "en" | "id") => {
      let started = 0;
      const html = await translateHtml(content[other[to]].html, other[to], to, ({ step, done, total }) => {
        if (step === "translate") {
          const title = t.about.translating.replace("{done}", String(done)).replace("{total}", String(total));
          toast.loading(title, { id: "translate", description: undefined });
          return;
        }
        started ||= Date.now();
        const elapsed = (Date.now() - started) / 1000;
        const mb = (bytes: number) => (bytes / 1e6).toFixed(1);
        const left = elapsed > 1 && done ? Math.ceil((elapsed * (total - done)) / done) : null;
        toast.loading(`${t.about.downloadingModel} ${Math.floor((done / total) * 100)}%`, {
          id: "translate",
          description: `${mb(done)} / ${mb(total)} MB${left === null ? "" : ` · ${t.about.timeLeft.replace("{time}", `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`)}`}`,
        });
      });
      update(to, { html });
    },
    onMutate: () => toast.loading(t.about.translatePreparing, { id: "translate", description: undefined }),
    onSuccess: () => toast.success(t.about.translated, { id: "translate", description: undefined }),
    onError: (err) => {
      console.error(err);
      toast.error(t.about.translateError, { id: "translate", description: undefined });
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/about", {
        method: item ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item?.id, email, location, content: joinLanguages(content), isActive }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || t.about.saveError);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about-list"] });
      toast.success(item ? t.about.updated : t.about.added);
      onSaved?.();
      onClose();
    },
    onError: (err) => toast.error(err.message),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{item ? t.about.editTitle : t.about.addTitle}</DialogTitle>
          <DialogDescription>{t.about.formDesc}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="about-email">{t.about.publicEmail}</Label>
              <Input id="about-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="about-location">{t.about.location}</Label>
              <Input id="about-location" value={location} onChange={(e) => setLocation(e.target.value)} required />
            </div>
            {([["id", t.about.contentId], ["en", t.about.contentEn]] as const).map(([key, label]) => (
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
                    onClick={() => translate.mutate(key)}
                  >
                    {translate.isPending && translate.variables === key ? (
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
                  placeholder={key === "id" ? t.about.contentIdPlaceholder : undefined}
                  onChange={(html) => update(key, { html })}
                  className="flex-1 sm:max-h-96"
                />
                <CvUpload
                  label={key === "id" ? t.about.cvUploadId : t.about.cvUploadEn}
                  lang={key}
                  value={content[key].cv}
                  onChange={(cv) => update(key, { cv })}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="about-active">{t.about.activeLabel}</Label>
            <Switch id="about-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={save.isPending || translate.isPending || !content.en.html}>
              {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
