interface AboutColumns {
  content: string;
  contentIndonesian: string | null;
  cvEnglish: string | null;
  cvIndonesian: string | null;
}

export interface Bio {
  html: string;
  /** URL of the PDF, or "". */
  cv: string;
}

/** The bio and CV of an About row, per language. */
export const byLanguage = (about: AboutColumns): Record<"en" | "id", Bio> => ({
  en: { html: about.content, cv: about.cvEnglish ?? "" },
  id: { html: about.contentIndonesian ?? "", cv: about.cvIndonesian ?? "" },
});
