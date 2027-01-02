/**
 * Recibe el webhook de Sanity.io cuando se crea/edita/borra un
 * documento, y refresca el cache de Next.js para que el sitio muestre
 * el contenido nuevo sin esperar al próximo deploy.
 *
 * Reescrito para App Router: la versión anterior (pages/api/revalidate.js)
 * usaba `res.revalidate(path)`, que es la API de revalidación de
 * getStaticProps del Pages Router -- no tiene ningún efecto sobre las
 * páginas de app/(website)/[lang]/**, que es donde vive hoy todo el
 * sitio. Ese era el motivo real por el que los cambios en Sanity no se
 * reflejaban solos.
 *
 * Ahora se usa `revalidateTag` (next/cache), la API de invalidación
 * bajo demanda del App Router. Todas las consultas de
 * lib/sanity/client.ts comparten la etiqueta SANITY_TAG, así que
 * cualquier cambio en el Studio refresca todo el sitio, en los dos
 * idiomas y sin mantener una lista de tipos de documento (antes
 * faltaba "legalPage", y las páginas legales no se enteraban del aviso).
 *
 * Setup del webhook en Sanity (sanity.io/manage -> API -> Webhooks),
 * sigue siendo el mismo que antes:
 * 1. Nombre y descripción a gusto.
 * 2. URL: https://TU_DOMINIO/api/revalidate
 * 3. Dataset: production (o el que corresponda).
 * 4. Trigger on: Create, Update, Delete.
 * 5. Filter: vacío (se quiere avisar de cualquier tipo de documento).
 * 6. Projection: vacío (se necesita el documento completo: _type, slug, etc).
 * 7. HTTP method: POST.
 * 8. API version: v2021-03-25 (o más reciente).
 * 9. Secret: el mismo valor que SANITY_REVALIDATE_SECRET en .env.local / Vercel.
 */

import { revalidateTag } from "next/cache";
import { parseBody } from "next-sanity/webhook";
import { NextRequest, NextResponse } from "next/server";
import { SANITY_TAG } from "@/lib/sanity/config";

const secret = process.env.SANITY_REVALIDATE_SECRET;

export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody(req, secret);

    if (!isValidSignature) {
      return NextResponse.json(
        { revalidated: false, message: "Invalid signature" },
        { status: 401 }
      );
    }

    if (!body) {
      return NextResponse.json(
        { revalidated: false, message: "Empty body" },
        { status: 400 }
      );
    }

    // `expire: 0` borra el dato viejo al instante. Con el perfil "max", el
    // primer visitante después de un cambio todavía recibía la versión
    // anterior mientras la nueva se generaba por detrás.
    revalidateTag(SANITY_TAG, { expire: 0 });

    return NextResponse.json({
      revalidated: true,
      now: Date.now(),
      type: body?._type ?? null,
      slug: body?.slug?.current ?? null,
    });
  } catch (err: any) {
    console.error("Error revalidating", err);
    return NextResponse.json(
      { revalidated: false, message: err?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
