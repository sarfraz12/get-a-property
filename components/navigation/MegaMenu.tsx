// components/navigation/MegaMenu.tsx
//
// "Big menu" del navbar: reemplaza el dropdown chico del item de menú
// de propiedades por un panel ancho con
//   - los links que ya tenía ese item en Sanity (navbarData.children),
//   - todas las categorías agrupadas por tipo (Tipo de propiedad /
//     Tipo de oferta / Ubicación) con su cantidad de publicaciones,
//   - un banner con la foto de una categoría destacada.
// Las categorías salen solas de Sanity (allcatquery), así que una
// categoría nueva aparece en el menú sin tocar código: basta con
// asignarle su "Tipo de categoría".
//
// MegaMenuDesktop: se abre al pasar el mouse o al hacer click, y se
// cierra con Escape, al hacer click afuera o al salir del panel.
// MegaMenuMobile: misma información dentro del acordeón del menú móvil.
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/utils/all";
import { NAV_GROUP_LABEL, NAV_GROUP_ORDER, l, type NavCategory, type NavGroupKey } from "@/lib/categoryNav";

const COPY = {
  es: { explore: "Explorar", viewAll: "Ver todas las propiedades", viewCategory: "Ver categoría", properties: "propiedades", featured: "Destacado" },
  en: { explore: "Explore", viewAll: "View all properties", viewCategory: "View category", properties: "properties", featured: "Featured" },
};

interface Props {
  item: any;
  lang: string;
  groups: Record<NavGroupKey, NavCategory[]>;
  banner?: NavCategory | null;
  active?: boolean;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={2.5} stroke="currentColor" className={cx("h-3.5 w-3.5 transition-transform duration-200", open && "rotate-180")}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={2} stroke="currentColor" className="h-4 w-4 transition-transform group-hover:translate-x-0.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export function MegaMenuDesktop({ item, lang, groups, banner, active }: Props) {
  const t = lang === "en" ? COPY.en : COPY.es;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onPointer(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const openNow = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  const visibleGroups = NAV_GROUP_ORDER.filter((k) => groups[k].length > 0);

  return (
    // OJO: este wrapper NO es "relative" a propósito -- así el panel
    // (absolute) se posiciona contra el <nav> sticky y ocupa todo el
    // ancho de la barra, no sólo el ancho del botón.
    <div ref={ref} onMouseEnter={openNow} onMouseLeave={closeSoon}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={(e) => {
          // Con mouse el panel ya se abrió al pasar por encima: el click
          // lo deja abierto (si alternara, se cerraría al instante). Con
          // toque o teclado, el click sí abre/cierra.
          if ((e.nativeEvent as PointerEvent).pointerType === "mouse") return openNow();
          setOpen((v) => !v);
        }}
        className={cx(
          "flex h-20 items-center gap-1 text-[15px] font-semibold tracking-tight transition-colors",
          active || open ? "text-black dark:text-white" : "text-black/60 hover:text-black dark:text-white/60 dark:hover:text-white"
        )}
      >
        {item.label}
        <Chevron open={open} />
      </button>

      <div
        className={cx(
          "absolute inset-x-0 top-full z-40 border-t border-black/10 bg-white shadow-2xl shadow-black/10 transition-all duration-200 dark:border-white/10 dark:bg-neutral-950",
          open ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
          {/* Columna 1: links propios del item (Sanity -> navbarData.children) */}
          <div className="col-span-3 border-r border-black/10 pr-8 dark:border-white/10">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">{t.explore}</p>
            <ul className="mt-4 space-y-1">
              {(item.children || []).map((child: any, i: number) => (
                <li key={i}>
                  <Link
                    href={`/${lang}${child.path}`}
                    className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-bold text-black/80 transition-colors hover:bg-black/5 hover:text-black dark:text-white/80 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    {child.title}
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`/${lang}/all`}
              className="group mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-black px-4 py-2.5 text-[13px] font-bold text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-black"
            >
              {t.viewAll}
              <Arrow />
            </Link>
          </div>

          {/* Columnas de categorías agrupadas por tipo */}
          <div className={cx("grid gap-8", banner ? "col-span-6" : "col-span-9", visibleGroups.length >= 3 ? "grid-cols-3" : "grid-cols-2")}>
            {visibleGroups.map((key) => (
              <div key={key}>
                <p className="text-xs font-bold uppercase tracking-widest text-black/40 dark:text-white/40">{l(lang, NAV_GROUP_LABEL[key])}</p>
                <ul className="mt-4 space-y-0.5">
                  {groups[key].slice(0, 8).map((c) => (
                    <li key={c.id}>
                      <Link
                        href={c.href}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-black/75 transition-colors hover:bg-black/5 hover:text-black dark:text-white/75 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <span className="truncate">{c.title}</span>
                        {c.count > 0 && (
                          <span className="flex-shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-bold text-black/50 dark:bg-white/10 dark:text-white/50">
                            {c.count}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Banner de categoría destacada */}
          {banner && (
            <Link href={banner.href} className="group relative col-span-3 flex min-h-[240px] flex-col justify-end overflow-hidden rounded-2xl bg-gray-100">
              <Image
                src={banner.image}
                alt={banner.imageAlt}
                fill
                sizes="300px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-black">
                {t.featured}
              </span>
              <div className="relative p-5 text-white">
                <p className="text-xl font-extrabold">{banner.title}</p>
                {banner.count > 0 && (
                  <p className="mt-1 text-sm text-white/70">
                    {banner.count} {t.properties}
                  </p>
                )}
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold">
                  {t.viewCategory}
                  <Arrow />
                </span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function MegaMenuMobile({ item, lang, groups }: Props) {
  const t = lang === "en" ? COPY.en : COPY.es;
  const [open, setOpen] = useState(false);
  const visibleGroups = NAV_GROUP_ORDER.filter((k) => groups[k].length > 0);

  return (
    <div className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-2.5 text-[17px] font-bold tracking-tight text-black/80 transition-colors hover:text-black dark:text-white/80 dark:hover:text-white"
      >
        {item.label}
        <Chevron open={open} />
      </button>

      <div className="grid overflow-hidden transition-[grid-template-rows] duration-200 ease-in-out" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="min-h-0">
          <div className="space-y-5 pb-3 pl-4 pt-1">
            <div>
              {(item.children || []).map((child: any, i: number) => (
                <Link
                  key={i}
                  href={`/${lang}${child.path}`}
                  className="block py-2 text-[16px] font-bold text-black/70 transition-colors hover:text-black dark:text-white/70 dark:hover:text-white"
                >
                  {child.title}
                </Link>
              ))}
              <Link href={`/${lang}/all`} className="block py-2 text-[16px] font-bold text-brand-gold">
                {t.viewAll} →
              </Link>
            </div>

            {visibleGroups.map((key) => (
              <div key={key}>
                <p className="text-[11px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40">{l(lang, NAV_GROUP_LABEL[key])}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {groups[key].slice(0, 10).map((c) => (
                    <Link
                      key={c.id}
                      href={c.href}
                      className="rounded-full border border-black/15 px-3 py-1.5 text-sm font-semibold text-black/80 transition-colors hover:border-black hover:text-black dark:border-white/20 dark:text-white/80 dark:hover:border-white dark:hover:text-white"
                    >
                      {c.title}
                      {c.count > 0 && <span className="ml-1 text-black/40 dark:text-white/40">{c.count}</span>}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
