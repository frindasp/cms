/** Straight to ImageKit: Vercel refuses request bodies over 4.5 MB. Returns the URL. */
export async function uploadCv(file: Blob, lang: string): Promise<string> {
  const auth = await fetch("/api/upload");
  if (!auth.ok) throw new Error("Upload not allowed");
  const { token, expire, signature, publicKey } = await auth.json();
  const body = new FormData();
  const fields = { file, fileName: `cv-${lang}.pdf`, folder: "/cv", useUniqueFileName: "true", publicKey, token, expire: String(expire), signature };
  for (const [name, field] of Object.entries(fields)) body.append(name, field);
  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body });
  if (!res.ok) throw new Error("Upload failed");
  return (await res.json()).url;
}
