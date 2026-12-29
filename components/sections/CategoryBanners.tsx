// components/sections/CategoryBanners.tsx
//
// Banners grandes de las categorías de propiedades/servicios (reemplaza
// a la grilla de tarjetas cuadradas de CategoriesSection en el home).
// Diseño tipo "bento": el primer banner es el grande y los demás lo
// acompañan; en celular se apilan como franjas horizontales más bajas.
//
// Qué categorías aparecen (ver pickBannerCategories en
// lib/categoryNav.ts): las marcadas "¿Destacar en el landing page?" en
// Sanity; si no hay ninguna, los tipos de propiedad y de oferta. La foto
// es la "Imagen destacada" de cada categoría (con una foto del sitio
// como respaldo si todavía no tiene).
"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { cx } from "@/utils/all";
import { l, NAV_GROUP_LABEL, pickBannerCategories, toNavCategories, type NavGroupKey, type RawCategory } from "@/lib/categoryNav";

const COPY = {
  es: { eyebrow: "Categorías", title: "Encuentra la propiedad ideal", description: "Casas, apartamentos y terrenos en venta y alquiler, organizados para que llegues rápido a lo que buscas.", properties: "propiedades", cta: "Ver propiedades" },
  en: { eyebrow: "Categories", title: "Find the right property", description: "Houses, apartments and land for sale and rent, organized so you get to what you need fast.", properties: "properties", cta: "View properties" },
};

// Posición de cada banner en la grilla bento, según cuántos haya
// (1 a 5), para que nunca quede un hueco vacío. En lg la grilla es de
// 4 columnas; en sm, de 2.
function layoutFor(i: number, n: number): string {
  const lg: Record<number, string[]> = {
    1: ["lg:col-span-4 lg:row-span-2"],
    2: ["lg:col-span-2 lg:row-span-2", "lg:col-span-2 lg:row-span-2"],
    3: ["lg:col-span-2 lg:row-span-2", "lg:col-span-2", "lg:col-span-2"],
    4: ["lg:col-span-2 lg:row-span-2", "lg:col-span-2", "lg:col-span-1", "lg:col-span-1"],
    5: ["lg:col-span-2 lg:row-span-2", "lg:col-span-1", "lg:col-span-1", "lg:col-span-1", "lg:col-span-1"],
  };
  // sm: el primero ocupa toda la fila; si los demás quedan impares, el
  // último también.
  const rest = n - 1;
  const sm = i === 0 || (rest % 2 === 1 && i === n - 1) ? "sm:col-span-2" : "";
  return cx(sm, lg[n]?.[i]);
}

interface Props {
  categories?: RawCategory[];
  lang: string;
  title?: string;
  description?: string;
}

export default function CategoryBanners({ categories, lang, title, description }: Props) {
  const t = lang === "en" ? COPY.en : COPY.es;
  const items = useMemo(() => pickBannerCategories(toNavCategories(categories, lang), 5), [categories, lang]);

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">{t.eyebrow}</p>
        <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{title ?? t.title}</h2>
        <p className="mt-4 text-black/55 dark:text-white/55">{description ?? t.description}</p>
      </div>

      <div className="mt-8 grid auto-rows-[180px] grid-cols-1 gap-4 sm:mt-12 sm:auto-rows-[220px] sm:grid-cols-2 lg:auto-rows-[250px] lg:grid-cols-4">
        {items.map((c, i) => {
          const big = i === 0;
          const groupLabel = c.type !== "general" ? l(lang, NAV_GROUP_LABEL[c.type as NavGroupKey]) : null;
          return (
            <Link
              key={c.id}
              href={c.href}
              className={cx(
                "group relative flex flex-col justify-end overflow-hidden rounded-3xl bg-gray-100 shadow-sm dark:bg-white/10",
                layoutFor(i, items.length)
              )}
            >
              <Image
                src={c.image}
                alt={c.imageAlt}
                fill
                sizes={big ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/0" />

              {groupLabel && (
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-black shadow-sm sm:left-5 sm:top-5">
                  {groupLabel}
                </span>
              )}

              <div className={cx("relative flex items-end justify-between gap-4 p-5 text-white", big && "lg:p-8")}>
                <div className="min-w-0">
                  <h3 className={cx("font-extrabold leading-tight", big ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl sm:text-2xl")}>
                    {c.title}
                  </h3>
                  {big && c.description && <p className="mt-2 hidden max-w-md text-sm text-white/75 sm:line-clamp-2">{c.description}</p>}
                  <p className="mt-1 text-sm font-semibold text-white/70">
                    {c.count} {t.properties}
                  </p>
                </div>
                <span className="flex flex-shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition-transform group-hover:translate-x-0.5">
                  <span className={cx(!big && "hidden sm:inline lg:hidden xl:inline")}>{t.cta}</span>
                  →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
