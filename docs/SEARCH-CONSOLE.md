# Descubrimiento y Search Console de Lapacho Lab

La página pública de presentación es [Sobre Lapacho Lab](https://aprendenglish.vercel.app/sobre-lapacho). La aplicación sigue en [la portada](https://aprendenglish.vercel.app/). Estos dos enlaces, la guía de inglés y la página del Bañado están listados en `/sitemap.xml`; `/robots.txt` permite acceder a las páginas públicas. Que estén accesibles y puedan rastrearse no significa que Google las haya indexado ni que vayan a recibir un resultado enriquecido.

## Propiedad URL-prefix en el host actual

1. Desde la cuenta de Google que administrará la propiedad, elegí «Prefijo de la URL» en [Search Console](https://search.google.com/search-console/) e ingresá `https://aprendenglish.vercel.app/`.
2. Elegí el método «Etiqueta HTML» y copiá **solo** el valor de `content` de la etiqueta de verificación que entregue Google. Guardalo en la variable `GOOGLE_SITE_VERIFICATION` de Vercel **para Production** y generá un nuevo despliegue; el layout agrega la meta únicamente si la variable existe. No sustituyas ni publiques ningún otro dato de la cuenta.
3. Comprobá en el HTML de la portada que aparece `meta[name="google-site-verification"]` y luego volvé a Search Console para hacer clic en «Verificar». Mantené el valor si usás ese método.
4. Una vez que Search Console confirme la propiedad, remití `sitemap.xml` en «Sitemaps» e inspeccioná `/`, `/sobre-lapacho`, `/ingles-en-formosa` y `/formosa/banado-la-estrella` por sus URL completas. Si corresponde, usá «Solicitar indexación». Informá el estado solo cuando la herramienta lo muestre.

## Propiedad de Dominio, solo con DNS administrable

Si se configura un dominio propio y el equipo controla su DNS, agregá una propiedad de tipo «Dominio» y copiá el registro TXT **exacto** de Google en la zona que indique Search Console. No reemplaces otros TXT. Esperá la propagación, verificá la propiedad y mantené el registro. Antes de anunciar el nuevo sitio, actualizá el hostname en `lib/site.ts`, ajustá redirecciones/canonicals y remití el sitemap de la nueva propiedad. El host actual de Vercel no requiere pedir acceso al DNS de `vercel.app`; usá «Prefijo de la URL».

Fuentes: [Verificar una propiedad](https://support.google.com/webmasters/answer/9008080) · [Solicitar que Google vuelva a rastrear tus URL](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
