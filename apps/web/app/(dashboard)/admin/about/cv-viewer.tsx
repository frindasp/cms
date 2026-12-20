"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, FileText } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog";
import { useTranslation } from "@/components/language-provider";
import type { Bio } from "@/lib/bilingual";

interface CvViewerProps {
  content: Record<"en" | "id", Bio>;
  /** The CV to open first; it must exist. */
  lang: "en" | "id";
}

/** Shows the PDFs in the browser's own viewer. */
export function CvViewer({ content, lang }: CvViewerProps) {
  const { t } = useTranslation();
  const [shown, setShown] = useState(lang);
  const title = shown === "id" ? t.about.cvId : t.about.cvEn;
  const url = content[shown].cv;
  const other = shown === "id" ? "en" : "id";
  const hasOther = Boolean(content[other].cv);
  // With two CVs, next and previous both lead to the other one, so the loop never ends.
  const step = () => hasOther && setShown(other);

  return (
    <Dialog onOpenChange={(open) => open && setShown(lang)}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <FileText className="mr-1.5 h-4 w-4" />
          {t.about.cvView}
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex h-[90dvh] flex-col sm:max-w-5xl"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") step();
        }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pr-8">
          <DialogTitle className="mr-auto" aria-live="polite">{title}</DialogTitle>
          {hasOther && (
            <div className="flex items-center gap-1">
              <Button type="button" variant="outline" size="icon-sm" aria-label={t.common.previous} title={`${t.common.previous} (←)`} onClick={step}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-1 tabular-nums text-muted-foreground">{shown === "id" ? 1 : 2} / 2</span>
              <Button type="button" variant="outline" size="icon-sm" aria-label={t.common.next} title={`${t.common.next} (→)`} onClick={step}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline underline-offset-4">
            <ExternalLink className="h-4 w-4" />
            {t.about.cvNewTab}
          </a>
        </div>
        {/* A new frame per PDF keeps the switch out of the browser history. */}
        <iframe key={url} src={url} title={title} className="min-h-0 w-full flex-1 rounded-lg border bg-muted" />
      </DialogContent>
    </Dialog>
  );
}
