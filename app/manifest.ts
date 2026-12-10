import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lapacho Lab",
    short_name: "Lapacho Lab",
    description: "El juego bilingüe de Formosa.dev para practicar agentes de IA.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#15121a",
    theme_color: "#15121a",
    icons: [
      { src: "/lapacho-192.png", sizes: "192x192", type: "image/png" },
      { src: "/lapacho-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
