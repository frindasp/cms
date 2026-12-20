"use client";

import { ExternalLink, FileText } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@workspace/ui/components/dialog";
import { useTranslation } from "@/components/language-provider";

/** Shows the PDF in the browser's own viewer. */
export function CvViewer({ url }: { url: string }) {
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <FileText className="mr-1.5 h-4 w-4" />
          {t.about.cvView}
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="flex h-[90dvh] flex-col sm:max-w-5xl">
        <div className="flex items-center justify-between gap-4 pr-8">
          <DialogTitle>CV</DialogTitle>
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4">
            <ExternalLink className="h-4 w-4" />
            {t.about.cvNewTab}
          </a>
        </div>
        <iframe src={url} title={t.about.cvView} className="min-h-0 w-full flex-1 rounded-lg border bg-muted" />
      </DialogContent>
    </Dialog>
  );
}
