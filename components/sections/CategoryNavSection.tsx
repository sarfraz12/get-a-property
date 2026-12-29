// components/sections/CategoryNavSection.tsx
//
// Barra de navegación rápida por categoría (debajo del hero): pestañas
// por tipo (Tipo de propiedad / Tipo de oferta / Ubicación) y, debajo,
// las categorías de esa pestaña como "chips" con su miniatura y la
// cantidad de publicaciones. En celular la fila de chips se desliza de
// lado (sin hacer la página más larga); en tablet/escritorio se
// acomoda en varias líneas.
//
// Las categorías salen de Sanity (allcatquery) -- se agrupan con su
// campo "Tipo de categoría". Si no hay ninguna agrupada, la sección no
// se muestra.
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cx } from "@/utils/all";
import {
  groupNavCategories,
  l,
  NAV_GROUP_LABEL,
  NAV_GROUP_ORDER,
  toNavCategories,
  type NavGroupKey,
  type RawCategory,
} from "@/lib/categoryNav";

const COPY = {
  es: { title: "¿Qué estás buscando?", all: "Ver todo", properties: "propiedades" },
  en: { title: "What are you looking for?", all: "View all", properties: "properties" },
};

export default function CategoryNavSection({ categories, lang }: { categories?: RawCategory[]; lang: string }) {
  const t = lang === "en" ? COPY.en : COPY.es;
  const groups = useMemo(() => groupNavCategories(toNavCategories(categories, lang)), [categories, lang]);
  const tabs = NAV_GROUP_ORDER.filter((k) => groups[k].length > 0);
  const [active, setActive] = useState<NavGroupKey | null>(null);
  const current = active && tabs.includes(active) ? active : tabs[0];

  if (!current) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 md:pt-14 lg:px-8">
      <div className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm sm:p-7 dark:border-white/10 dark:bg-neutral-900">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="text-xl font-extrabold sm:text-2xl">{t.title}</h2>

          {/* Pestañas por tipo de categoría */}
          <div role="tablist" className="-mx-1 flex gap-1 overflow-x-auto rounded-full bg-black/5 p-1 dark:bg-white/10 [scrollbar-width:none]">
            {tabs.map((key) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={current === key}
                onClick={() => setActive(key)}
                className={cx(
                  "flex-shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors",
                  current === key
                    ? "bg-black text-white shadow-sm dark:bg-white dark:text-black"
                    : "text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
                )}
              >
                {l(lang, NAV_GROUP_LABEL[key])}
              </button>
            ))}
          </div>
        </div>

        {/* Chips de la pestaña activa */}
        <div className="-mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [scrollbar-width:none]">
          {groups[current].map((c) => (
            <Link
              key={c.id}
              href={c.href}
              className="group flex flex-shrink-0 snap-start items-center gap-3 rounded-full border border-black/10 bg-white py-1.5 pl-1.5 pr-4 transition-all hover:-translate-y-0.5 hover:border-black/30 hover:shadow-md dark:border-white/15 dark:bg-neutral-900 dark:hover:border-white/40"
            >
              <span className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-gray-100">
                <Image src={c.image} alt={c.imageAlt} fill sizes="40px" className="object-cover" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold text-black dark:text-white">{c.title}</span>
                <span className="text-xs font-medium text-black/45 dark:text-white/45">
                  {c.count} {t.properties}
                </span>
              </span>
            </Link>
          ))}
          <Link
            href={`/${lang}/all`}
            className="flex flex-shrink-0 snap-start items-center rounded-full bg-black px-5 text-sm font-bold text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-black"
          >
            {t.all} →
          </Link>
        </div>
      </div>
    </section>
  );
}
