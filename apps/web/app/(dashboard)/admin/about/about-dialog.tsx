"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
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
import { Textarea } from "@workspace/ui/components/textarea";
import { useTranslation } from "@/components/language-provider";
import { joinLanguages, splitLanguages } from "@/lib/bilingual";

export interface AboutItem {
  id: string;
  email: string;
  location: string;
  content: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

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
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-4xl">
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
            <div className="space-y-2">
              <Label htmlFor="about-content-id">{t.about.contentId}</Label>
              <Textarea
                id="about-content-id"
                lang="id"
                className="max-h-72"
                rows={10}
                value={content.id}
                placeholder={t.about.contentIdPlaceholder}
                onChange={(e) => setContent((prev) => ({ ...prev, id: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="about-content-en">{t.about.contentEn}</Label>
              <Textarea
                id="about-content-en"
                lang="en"
                className="max-h-72"
                rows={10}
                value={content.en}
                onChange={(e) => setContent((prev) => ({ ...prev, en: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="about-active">{t.about.activeLabel}</Label>
            <Switch id="about-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t.common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
