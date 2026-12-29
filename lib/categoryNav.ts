// lib/categoryNav.ts
//
// Helper compartido por el mega menú del navbar
// (components/navigation/MegaMenu.tsx), la barra de navegación por
// categoría (components/sections/CategoryNavSection.tsx) y los banners
// de categorías (components/sections/CategoryBanners.tsx).
//
// Recibe las categorías tal cual vienen de Sanity (allcatquery en
// lib/sanity/groq.js: título ya traducido, slug, categoryType, color,
// featured, featuredImage, description y count) y las deja listas para
// pintar: agrupadas por tipo (Ubicación / Tipo de propiedad / Oferta),
// con la URL de su imagen resuelta y ordenadas por cantidad de
// publicaciones.
import { urlForImage } from "@/lib/sanity/image";
import { getCategorySlug, type CategoryType, type FilterGroupKey } from "@/lib/categoryFilters";

export interface RawCategory {
  _id?: string;
  title?: string;
  slug?: { current?: string } | string | null;
  categoryType?: CategoryType | null;
  color?: string;
  description?: string;
  featured?: boolean;
  featuredImage?: any;
  count?: number;
}

export interface NavCategory {
  id: string;
  title: string;
  slug: string;
  href: string;
  type: CategoryType;
  description?: string;
  featured: boolean;
  count: number;
  image: string;
  hasOwnImage: boolean;
  imageAlt: string;
}

export type NavGroupKey = FilterGroupKey;

export const NAV_GROUP_ORDER: NavGroupKey[] = ["propertyType", "offerType", "location"];

export const NAV_GROUP_LABEL: Record<NavGroupKey, { es: string; en: string }> = {
  propertyType: { es: "Tipo de propiedad", en: "Property type" },
  offerType: { es: "Tipo de oferta", en: "Offer type" },
  location: { es: "Ubicación", en: "Location" },
};

// Fotos del propio sitio (public/images) para las categorías que
// todavía no tienen "Imagen destacada" cargada en Sanity.
const FALLBACK_IMAGES = [
  "/images/placeholder-hero-1.jpg",
  "/images/placeholder-hero-2.jpg",
  "/images/placeholder-hero-3.jpg",
  "/images/lotes-frente-playa.webp",
  "/images/asset.jpg",
];

export function toNavCategories(raw: RawCategory[] | null | undefined, lang: string): NavCategory[] {
  const list: NavCategory[] = [];
  (raw || []).forEach((c, i) => {
    const slug = getCategorySlug(c as any);
    if (!slug || !c?.title) return;
    const own = c.featuredImage ? urlForImage(c.featuredImage)?.src : null;
    list.push({
      id: c._id || slug,
      title: c.title,
      slug,
      href: `/${lang}/${slug}`,
      type: (c.categoryType || "general") as CategoryType,
      description: c.description,
      featured: Boolean(c.featured),
      count: c.count || 0,
      image: own || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length],
      hasOwnImage: Boolean(own),
      imageAlt: c.featuredImage?.alt || c.title,
    });
  });
  return list.sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
}

export function groupNavCategories(list: NavCategory[]): Record<NavGroupKey, NavCategory[]> {
  const groups: Record<NavGroupKey, NavCategory[]> = { propertyType: [], offerType: [], location: [] };
  for (const c of list) {
    if (c.type !== "general") groups[c.type as NavGroupKey]?.push(c);
  }
  return groups;
}

// Categorías para los banners: primero las marcadas "Destacar en el
// landing page" en Sanity; si no hay ninguna, los tipos de propiedad y
// de oferta (lo que el negocio "vende"), y como último recurso
// cualquier categoría con publicaciones.
export function pickBannerCategories(list: NavCategory[], limit = 5): NavCategory[] {
  const featured = list.filter((c) => c.featured);
  if (featured.length > 0) return featured.slice(0, limit);
  const products = list.filter((c) => c.type === "propertyType" || c.type === "offerType");
  if (products.length > 0) return products.slice(0, limit);
  return list.filter((c) => c.count > 0).slice(0, limit);
}

export function l(lang: string, v: { es: string; en: string }) {
  return lang === "en" ? v.en : v.es;
}
