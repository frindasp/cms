---
trigger: always_on
---

# Color Grading & Theme Standardization (`cms`)

## 9-Theme Matrix
Seluruh UI harus mendukung 9 kombinasi tema secara konsisten:
- **Default:** `light`, `dark`, `system`
- **Liquid Glass:** `liquid-glass-light`, `liquid-glass-dark`, `liquid-glass-system`
- **Neo-Brutalism:** `neo-brutalism-light`, `neo-brutalism-dark`, `neo-brutalism-system`

## Standar Kontras & Aksesibilitas
- **WCAG AA Minimum 4.5:1** untuk pasangan `foreground`/`background`, `card-foreground`/`card`, `popover-foreground`/`popover`, dan `primary-foreground`/`primary`.
- **Minimum 3:1** untuk `muted-foreground` dan `border` terhadap permukaan masing-masing.

## Identitas Visual Preset
1. **Default:** Palet netral Zinc/Slate, radius `0.625rem`, border 1px halus, shadow lembut.
2. **Liquid Glass:** Palet Cool Arctic (Light) / Abyssal Navy (Dark), radial mesh gradient pada `body`, permukaan translucent dengan `backdrop-filter: blur(20px) saturate(180%)`, popover/dropdown alpha `>= 0.85` agar tetap mudah dibaca, specular top inset highlight, radius `0.875rem`.
3. **Neo-Brutalism:** Warm Paper (`#FFFDF5`) + tinta `#111111` + primary Electric Indigo (Light); Deep Charcoal (`#121216`) + border `#F4F4F0` + primary Amber-Lime (Dark); radius `0.25rem`, border solid `2px`, hard offset shadow (`4px 4px 0px`), active press translation tanpa blur.

## Aturan Teknis Token CSS (`cms` / Tailwind v4)
- Selalu gunakan format warna CSS valid (`oklch(...)`) untuk seluruh token di `packages/ui/src/styles/globals.css`.
- Setiap blok tema **wajib** mendefinisikan seluruh token `--sidebar-*` (`--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring`).
- **Dilarang** memakai `!important` pada `background-color` atau `border-color` agar utilitas state komponen (`border-primary`, `bg-primary/10`, `border-destructive`) tetap bekerja.
- `@custom-variant dark` wajib mencakup `.dark`, `.is-dark`, `.liquid-glass-dark`, dan `.neo-brutalism-dark` agar semua class `dark:*` aktif pada tema kustom mode gelap maupun `*-system` saat OS gelap.
