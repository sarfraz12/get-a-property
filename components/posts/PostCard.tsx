// components/posts/PostCard.tsx
//
// Tarjeta de post/propiedad usada en todo el sitio (home -> recientes,
// listado de categorías, relacionados del post y búsqueda).
//
// REDISEÑO (dic. 2026, pedido del cliente): antes la caja blanca con
// título/precio/puntos clave flotaba ADENTRO de la foto (position
// absolute, pegada abajo), así que tapaba casi toda la imagen y ninguna
// de las dos se apreciaba. Ahora la tarjeta es vertical en dos bloques
// que se apoyan uno sobre otro sin taparse:
//   1) la FOTO horizontal (3:2) con bordes redondeados, ajustada
//      (object-cover) al tamaño de la tarjeta, con la insignia encima;
//   2) la CAJA DE ESPECIFICACIONES (título, ubicación, precio y hasta 3
//      puntos clave), que se monta sólo sobre la última parte de la foto
//      con un margen negativo, en vez de cubrirla entera.
// La tarjeta ocupa toda la altura de su celda (h-full + flex-col) para
// que todas las tarjetas de una misma fila queden parejas.
//
// De dónde sale cada dato (resuelto desde lib/sanity/groq.js):
// - post.price / post.location / post.highlights -> lib/sanity/schemas/post.js
// - post.categories[].color -> lib/sanity/schemas/category.js
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { parseISO, format } from "date-fns";
import { es } from "date-fns/locale";
import { urlForImage } from "@/lib/sanity/image";
import { cx } from "@/utils/all";
import CategoryBadge from "@/components/blog/CategoryBadge";
import { renderKeyFeatureIcon, type KeyFeatureItem } from "@/components/blog/keyFeatureIcons";

export interface PostCardPost {
  _id: string;
  _createdAt?: string;
  publishedAt?: string;
  title?: string;
  excerpt?: string;
  estReadingTime?: number;
  galleryCount?: number;
  slug?: { current: string };
  mainImage?: any;
  author?: { name?: string };
  categories?: { title?: string; color?: string; slug?: { current?: string } | string }[];
  price?: string;
  location?: string;
  // Puntos clave elegidos a mano en Sanity (icono + texto). Ver
  // lib/sanity/schemas/post.js -> highlights.
  highlights?: KeyFeatureItem[];
}

interface PostCardProps {
  post: PostCardPost;
  lang: string;
  index?: number;
  pathPrefix?: string; // ej. "all" -> /{lang}/all/post/{slug}
}

const COPY: Record<string, { minRead: string; photos: string }> = {
  es: { minRead: "min", photos: "fotos" },
  en: { minRead: "min", photos: "photos" },
};

// Cantidad de fotos de galería a mostrar cuando el post todavía no
// tiene ninguna cargada en Sanity (ver comentario arriba).
const PLACEHOLDER_PHOTO_COUNT = 3;

/* ------------------------------------------------------------------ */
/*  Íconos de línea simple, usados sólo en la fila de respaldo (sin    */
/*  "puntos clave" reales cargados todavía)                            */
/* ------------------------------------------------------------------ */

function TagIcon({ className = "h-5 w-5 flex-shrink-0 sm:h-6 sm:w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.6} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 11.5V5a2 2 0 0 1 2-2h6.5a2 2 0 0 1 1.41.59l8 8a2 2 0 0 1 0 2.82l-6.5 6.5a2 2 0 0 1-2.82 0l-8-8A2 2 0 0 1 3 11.5Z" />
      <circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ClockIcon({ className = "h-5 w-5 flex-shrink-0 sm:h-6 sm:w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.6} stroke="currentColor" className={className}>
      <circle cx="12" cy="12" r="8.5" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5V12l3 2" />
    </svg>
  );
}

function PhotoIcon({ className = "h-5 w-5 flex-shrink-0 sm:h-6 sm:w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.6} stroke="currentColor" className={className}>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8.5" cy="10" r="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m4 16.5 4.5-4.5a2 2 0 0 1 2.8 0L15 15.5m2-2 .8-.8a2 2 0 0 1 2.8 0l.4.4" />
    </svg>
  );
}

function PinIcon({ className = "h-4 w-4 flex-shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.8} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </svg>
  );
}

export default function PostCard({ post, lang, index = 0, pathPrefix = "all" }: PostCardProps) {
  const t = COPY[lang] || COPY.es;

  // Aparece con fade + subida cuando la tarjeta entra en pantalla
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const image = post?.mainImage ? urlForImage(post.mainImage) : null;
  const category = post?.categories?.[0]?.title;
  const rawDate = post?.publishedAt || post?._createdAt;
  const dateLabel = rawDate ? format(parseISO(rawDate), "dd MMM yyyy", { locale: lang === "es" ? es : undefined }) : null;
  const postUrl = `/${lang}/${pathPrefix}/post/${post.slug?.current}`;

  const readTime = Math.max(1, post?.estReadingTime || 0) || 3;
  const photoCount = post?.galleryCount && post.galleryCount > 0 ? post.galleryCount : PLACEHOLDER_PHOTO_COUNT;

  // Hasta 3 "puntos clave" elegidos a mano en Sanity. Si no hay
  // ninguno cargado todavía, se usa la fila de respaldo (categoría /
  // tiempo de lectura / fotos) para que la tarjeta nunca quede vacía.
  const keyItems = (post?.highlights || []).filter(h => h?.text).slice(0, 3);
  const hasKeyItems = keyItems.length > 0;

  // Cada punto clave se muestra entero (sin "..."); si no caben en una
  // línea, bajan a la siguiente en vez de recortarse.
  const featureClass = "flex min-w-0 items-start gap-1.5";
  const iconClass = "mt-px h-4 w-4 flex-shrink-0 text-black/45 dark:text-white/45";

  return (
    <Link
      href={postUrl}
      ref={cardRef}
      style={{ transitionDelay: `${index * 75}ms` }}
      className={cx(
        "group flex h-full flex-col transition-all duration-700 ease-out",
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      )}
    >
      {/* 1) FOTO horizontal con bordes redondeados. La imagen se ajusta
          (object-cover) a la proporción de la tarjeta en cada vista. */}
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-3xl bg-gray-100 shadow-lg shadow-black/10 dark:bg-white/10">
        {image ? (
          <Image
            src={image.src}
            alt={post.mainImage?.alt || post.title || "Thumbnail"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-black/15 dark:text-white/15">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.4} stroke="currentColor" className="h-14 w-14">
              <path strokeLinecap="round" strokeLinejoin="round" d="m3 11 9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5" />
            </svg>
          </div>
        )}

        {/* asLink={false}: la tarjeta entera ya es un <Link>. */}
        <CategoryBadge
          categories={post?.categories}
          lang={lang}
          limit={1}
          asLink={false}
          className="absolute left-4 top-4 sm:left-5 sm:top-5"
        />
      </div>

      {/* 2) CAJA DE ESPECIFICACIONES: se monta sólo sobre la PARTE DE
          ABAJO de la foto (margen negativo -mt-12/-mt-14), no encima de
          toda la imagen como antes, así se aprecian las dos. */}
      <div className="relative z-10 mx-3 -mt-12 flex flex-1 flex-col rounded-2xl bg-white p-5 shadow-xl shadow-black/10 sm:mx-4 sm:-mt-14 sm:p-6 dark:bg-neutral-900">
        {/* Título a todo el ancho; debajo, ubicación (izq.) y precio o
            fecha (der.) en la misma línea. */}
        <h3 className="line-clamp-2 text-lg font-extrabold leading-snug text-black transition-colors group-hover:text-brand-gold dark:text-white sm:text-xl">
          {post.title}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1 text-sm font-medium text-black/50 dark:text-white/50">
            {post?.location && (
              <>
                <PinIcon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{post.location}</span>
              </>
            )}
          </p>
          {(post?.price || dateLabel) && (
            <span className="flex-shrink-0 whitespace-nowrap text-lg font-extrabold text-black dark:text-white sm:text-xl">
              {post?.price || dateLabel}
            </span>
          )}
        </div>

        {/* Fila inferior: hasta 3 puntos clave (o la fila de respaldo).
            El texto puede ocupar 2 líneas en vez de cortarse con "...". */}
        <div className="flex-1" />
        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-black/10 pt-4 text-xs font-semibold leading-tight text-black/70 sm:mt-5 sm:pt-5 sm:text-[13px] dark:border-white/10 dark:text-white/70">
          {hasKeyItems ? (
            keyItems.map((item, i) => (
              <span key={i} className={featureClass} title={item.text}>
                {renderKeyFeatureIcon(item, i, iconClass)}
                <span className="line-clamp-2">{item.text}</span>
              </span>
            ))
          ) : (
            <>
              <span className={featureClass}>
                <TagIcon className={iconClass} />
                <span className="line-clamp-2">{category || "—"}</span>
              </span>
              <span className={featureClass}>
                <ClockIcon className={iconClass} />
                <span className="line-clamp-2">{readTime} {t.minRead}</span>
              </span>
              <span className={featureClass}>
                <PhotoIcon className={iconClass} />
                <span className="line-clamp-2">{photoCount} {t.photos}</span>
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
