// Иконки категорий. Эмодзи из базы выглядят по-разному на каждом телефоне,
// поэтому на сайте рисуем единый набор. Бот по-прежнему использует эмодзи (category.icon).

import {
  BrickWall, Broom, Calculator, Cog, Cuboid, Droplets, DraftingCompass, Flame, Grid3x3, HardHat, House,
  Mountain, PaintRoller, Plug, Road, Ruler, ShieldCheck, ShowerHead, Toolbox, Trash2, Waves, Zap,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

const ICONS: Record<string, LucideIcon> = {
  construction: BrickWall,
  renovation: PaintRoller,
  roofing: House,
  electrical: Zap,
  plumbing: ShowerHead,
  welding: Flame,
  cleaning: Broom,
  "debris-removal": Trash2,
  foreman: HardHat,
  surveyor: DraftingCompass,
  "safety-engineer": ShieldCheck,
  "electrical-engineer": Plug,
  "plumbing-engineer": Droplets,
  "road-engineer": Road,
  "hydraulic-engineer": Waves,
  "structural-engineer": Ruler,
  estimator: Calculator,
  "sand-gravel": Mountain,
  concrete: Cuboid,
  "formwork-rental": Grid3x3,
  "tools-rental": Toolbox,
  "equipment-rental": Cog,
};

// Спецтехника и леса: в библиотеке таких иконок нет, нарисованы в той же сетке 24×24.
const CUSTOM: Record<string, ReactNode> = {
  excavator: (
    <>
      <rect x="9" y="17" width="13" height="4" rx="2" />
      <path d="M11 17v-6h5l2 3h3v3M11 13 7 5 2.5 9.500M2.500 9.500 2 13.500h3.500z" />
    </>
  ),
  crane: <path d="M8 21V3M12 21V6M8 3l13 3H3l5-3M8 10l4 4M12 10l-4 4M8 18l4-4M5.500 21h9M19 6v6M17 12h4v3h-4z" />,
  "dump-truck": (
    <>
      <path d="M2 6h12l-1.500 8H4zM2 17h2M8 17h8M14.500 9H18l4 4v4h-2" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  "concrete-mixer": (
    <>
      <path d="M3 8.500 11 5l3 7.500-9 1.500zM7 6.800l2.500 6.500M2 17h2M8 17h8M16 9h2.500L22 13v4h-2M16 9v8" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  "scaffolding-rental": <path d="M4 21V3M20 21V3M12 21V3M2 9h20M2 16h20M4 16l8-7M12 16l8-7" />,
};

export function CategoryIcon({ slug, fallback, className = "size-6" }: { slug: string; fallback: string; className?: string }) {
  const custom = CUSTOM[slug];
  if (custom) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        {custom}
      </svg>
    );
  }
  const Icon = ICONS[slug];
  // Новая категория в базе без своей иконки: показываем её эмодзи.
  return Icon ? <Icon className={className} strokeWidth={1.75} aria-hidden="true" /> : <span aria-hidden="true">{fallback}</span>;
}
