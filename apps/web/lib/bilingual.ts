/** Both languages of a bio share one `content` column; my-portfolio/lib/bilingual.ts reads the same format. */
const PAIR = /^<div lang="en">([\s\S]*)<\/div><div lang="id">([\s\S]*)<\/div>$/;

/** Content saved before there were two languages is English. */
export function splitLanguages(content: string): { en: string; id: string } {
  const pair = PAIR.exec(content.trim());
  return pair ? { en: pair[1]!, id: pair[2]! } : { en: content, id: "" };
}

export function joinLanguages({ en, id }: { en: string; id: string }): string {
  return id.trim() ? `<div lang="en">${en.trim()}</div><div lang="id">${id.trim()}</div>` : en.trim();
}
