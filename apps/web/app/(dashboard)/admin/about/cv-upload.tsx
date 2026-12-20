"use client";

import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";
import { useTranslation } from "@/components/language-provider";
import { CvViewer } from "./cv-viewer";

const MAX_MB = 20;

interface CvUploadProps {
  /** URL of the PDF, or "". */
  value: string;
  onChange: (url: string) => void;
  /** Names the language. */
  label: string;
  lang: string;
}

export function CvUpload({ value, onChange, label, lang }: CvUploadProps) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);

  // Straight to ImageKit: Vercel refuses request bodies over 4.5 MB.
  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (file.type !== "application/pdf") throw new Error(t.about.cvOnlyPdf);
      if (file.size > MAX_MB * 1024 * 1024) throw new Error(t.about.cvTooLarge.replace("{size}", String(MAX_MB)));
      const auth = await fetch("/api/upload");
      if (!auth.ok) throw new Error(t.about.cvError);
      const { token, expire, signature, publicKey } = await auth.json();
      const body = new FormData();
      const fields = { file, fileName: `cv-${lang}.pdf`, folder: "/cv", useUniqueFileName: "true", publicKey, token, expire: String(expire), signature };
      for (const [name, field] of Object.entries(fields)) body.append(name, field);
      const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body });
      if (!res.ok) throw new Error(t.about.cvError);
      return (await res.json()).url as string;
    },
    onSuccess: (url) => {
      onChange(url);
      toast.success(t.about.cvUploaded);
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) upload.mutate(file);
        }}
      />
      <Button type="button" variant="outline" size="sm" disabled={upload.isPending} onClick={() => input.current?.click()}>
        {upload.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Upload className="mr-1.5 h-4 w-4" />}
        {value ? t.about.cvReplace : label}
      </Button>
      {value && (
        <>
          <CvViewer url={value} />
          <Button type="button" variant="ghost" size="icon" aria-label={t.about.cvRemove} title={t.about.cvRemove} onClick={() => onChange("")}>
            <X className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}
