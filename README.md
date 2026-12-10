# Lapacho Lab · Formosa.dev

Laboratorio público para aprender agentes de IA, automatización, operación y comunicación técnica, con ruta inglés↔español. Sin cuenta ni API propia. El progreso y las notas se guardan en el navegador. Los ejercicios usan ejemplos sintéticos o genéricos.

Stack: Next.js App Router, React, TypeScript y exportación estática en Vercel. El motor de práctica es un módulo de navegador sin dependencias. No requiere variables de entorno, base de datos ni servidor de aplicación.

`npm install` · `npm run dev` · `npm test` · `npm run build`

Contenido inspirado en escalas iniciales del MCER y evidencia de recuperación activa y práctica espaciada. La pronunciación escrita es aproximada, con mayúsculas para marcar la sílaba fuerte. La voz depende del navegador. No es una certificación de idioma.

## Ruta de Formosa

Seis escenas 3D originales hechas en Blender, basadas temáticamente en lugares reales. No son recreaciones documentales. Las postales aportadas conservan el archivo original y las fotos de Wikimedia se muestran sin filtros ni recortes (copias redimensionadas por Wikimedia). Cada ficha tiene créditos y acceso al original.

| Lugar | Fuente fotográfica | Autor | Licencia |
|---|---|---|---|
| Costanera | [Archivo](https://commons.wikimedia.org/wiki/File:Paisaje-Formosa-Argentina.jpg) | CeElizabethMA | CC BY-SA 4.0 |
| Estación | [Archivo](https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_Formosa.jpg) | Santiago matamoro | CC BY-SA 4.0 |
| Puente Riacho | [Archivo](https://commons.wikimedia.org/wiki/File:Puente_Riacho_Formosa.jpg) | Tencho | CC BY-SA 3.0 |
| Laguna Oca | [Archivo](https://commons.wikimedia.org/wiki/File:Formosa_Laguna_Oca.jpg) | Tencho | CC BY-SA 4.0 |
| Bañado La Estrella | [Archivo](https://commons.wikimedia.org/wiki/File:Ba%C3%B1ado_La_Estrella_%E2%80%93_Las_Lomitas_%E2%80%93_Formosa_25.jpg) | Iro Bosero | CC BY-SA 4.0 |
| Plaza San Martín | [Archivo](https://commons.wikimedia.org/wiki/File:Plaza_San_Mart%C3%ADn_-_Ciudad_de_Formosa_02.jpg) | Iro Bosero | CC BY-SA 4.0 |

## Conectar la identidad de GitHub

La aplicación separa identidad y progreso. GitHub solo identifica el perfil público; el juego no solicita acceso a repositorios ni modifica README. El token se usa en el servidor para consultar la identidad y se descarta; la sesión es una cookie firmada, HttpOnly, de un día. El progreso y la actividad son locales al navegador y no forman parte de una certificación.

1. Registrá una OAuth App con Homepage \`https://aprendenglish.vercel.app/\` y callback exacto \`https://aprendenglish.vercel.app/api/github/callback\`. No habilites device flow ni scopes adicionales.
2. Agregá en Vercel \`GITHUB_CLIENT_ID\`, \`GITHUB_CLIENT_SECRET\` y \`LAPACHO_SESSION_KEY\` (valor aleatorio de al menos 32 caracteres) para producción. El secreto y la llave de sesión nunca van al repositorio. \`LAPACHO_ORIGIN\` es opcional y por defecto usa la URL pública.
3. Volvé a desplegar. La app muestra el acceso solo si quedó configurado en el dominio canónico. Mientras tanto el juego sigue sin cuenta. Las previews no activan OAuth con las credenciales de producción.

## GitHub Pages

El kit está en \`docs/\` y no ejecuta autenticación ni guarda datos. Para publicarlo, elegir Settings → Pages → Deploy from a branch → main → /docs, después de integrar el PR. El juego y su sesión siguen en Vercel. Compartir en redes prepara la imagen o abre el menú nativo; ninguna acción publica sin intervención de la persona.

### Banco técnico y tarjetas

En esta edición las seis misiones tienen escenarios de producción y alternativas plausibles. La pestaña Entrevista cubre relevamiento, seis bloques de prompt, RAG/API, canales, traspaso humano, integraciones, QA, soporte y capacitación, además de VPS y AWS.

El resultado general y el de cada misión se pueden exportar con dos diseños: Insignia Costanera (fotografía acreditada) y Bañado Épico (interpretación artística), en ambos formatos. La puntuación técnica muestra los aciertos de primera vez; los ejercicios de idioma no hechos se marcan pendientes. Los cuadrados verdes son práctica de Lapacho, no actividad de tu GitHub. El progreso se guarda en localStorage del navegador, incluso al recargar o cerrar el panel; no sincroniza entre dispositivos. Los resultados de la primera edición se guardan localmente, aparte de la nueva evaluación.
