---
trigger: always_on
---

# Shadcn UI Component Standard

- Selalu gunakan komponen dari **shadcn/ui** (`@workspace/ui/components/*`), jangan gunakan elemen native HTML (`<button>`, `<input>`, `<select>`, `<textarea>`, atribut `title="..."` untuk tooltip, dll.) jika komponen shadcn/ui tersedia.
- Jika ada teks yang terpotong (*truncated* dengan `...` / `truncate`), **wajib** bungkus dengan komponen `Tooltip` (`TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`) dari shadcn/ui agar teks lengkapnya bisa dilihat saat di-hover.
