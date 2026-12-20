/** Both languages of a bio, each with its CV, share one `content` column; my-portfolio/lib/bilingual.ts reads the same format. */
const PAIR =
  /^<div lang="en"(?: data-cv="(https:[^"]*)")?>([\s\S]*)<\/div><div lang="id"(?: data-cv="(https:[^"]*)")?>([\s\S]*)<\/div>$/;

export interface Bio {
  html: string;
  /** URL of the PDF, or "". */
  cv: string;
}

export type BilingualBio = Record<"en" | "id", Bio>;

/** Content saved before there were two languages is English. */
export function splitLanguages(content: string): BilingualBio {
  const pair = PAIR.exec(content.trim());
  if (!pair) return { en: { html: content, cv: "" }, id: { html: "", cv: "" } };
  return { en: { html: pair[2]!, cv: pair[1] ?? "" }, id: { html: pair[4]!, cv: pair[3] ?? "" } };
}

export function joinLanguages({ en, id }: BilingualBio): string {
  if (!id.html.trim() && !id.cv && !en.cv) return en.html.trim();
  const block = (lang: string, { html, cv }: Bio) =>
    `<div lang="${lang}"${cv ? ` data-cv="${cv.replaceAll('"', "%22")}"` : ""}>${html.trim()}</div>`;
  return block("en", en) + block("id", id);
}
