"use client"

import { useRef, type ReactNode } from "react"
import { useMutation } from "@tanstack/react-query"
import { Loader2, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import { useTranslation } from "@/components/language-provider"
import { uploadCv } from "@/lib/upload-cv"
import { CvViewer } from "./cv-viewer"

const MAX_MB = 20

interface CvUploadProps {
  /** URL of the PDF, or "". */
  value: string
  onChange: (url: string) => void
  /** Names the language. */
  label: string
  lang: string
  /** More buttons. */
  children?: ReactNode
}

export function CvUpload({
  value,
  onChange,
  label,
  lang,
  children,
}: CvUploadProps) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)

  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (file.type !== "application/pdf") throw new Error(t.about.cvOnlyPdf)
      if (file.size > MAX_MB * 1024 * 1024)
        throw new Error(t.about.cvTooLarge.replace("{size}", String(MAX_MB)))
      return uploadCv(file, lang).catch(() => {
        throw new Error(t.about.cvError)
      })
    },
    onSuccess: (url) => {
      onChange(url)
      toast.success(t.about.cvUploaded)
    },
    onError: (err) => toast.error(err.message),
  })

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-2"
    >
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) upload.mutate(file)
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={upload.isPending}
        onClick={() => input.current?.click()}
      >
        {upload.isPending ? (
          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
        ) : (
          <Upload className="mr-1.5 h-4 w-4" />
        )}
        {value ? t.about.cvReplace : label}
      </Button>
      {value && <CvViewer url={value} />}
      {children}
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t.about.cvRemove}
          title={t.about.cvRemove}
          onClick={() => onChange("")}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
