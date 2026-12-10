import Image from "next/image";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { aboutPath, communityUrl, siteUrl } from "../../lib/site";
import "./marketing.css";

export function editorialMetadata(path: string, title: string, description: string, photo: { src: string; width: number; height: number; alt: string }): Metadata {
  const url = siteUrl + path;
  const img = { url: siteUrl + photo.src, width: photo.width, height: photo.height, alt: photo.alt };
  return { title, description, alternates: { canonical: url }, openGraph: { type: "website", locale: "es_AR", siteName: "Lapacho Lab", url, title, description, images: [img] }, twitter: { card: "summary_large_image", title, description, images: [{ url: img.url, alt: img.alt }] } };
}

export function EditorialPage({ kicker, title, intro, photo, cta, children }: {
  kicker: string; title: string; intro: string;
  photo: { src: string; alt: string; width: number; height: number; artist: string; source: string; license: string };
  cta: { href: string; label: string };
  children: ReactNode;
}) {
  return <div className="lapacho-marketing lm-editorial">
    <a href="#lm-content" className="lm-skip">Ir al contenido</a>
    <header className="lm-header"><div className="lm-wrap lm-top"><a className="lm-brand" href={aboutPath}><Image src="/formosa.webp" width={40} height={40} alt="" /><span>Lapacho<span className="lm-pink">.</span>Lab <small>FORMOSA.DEV</small></span></a><a className="lm-button lm-button-small" href={cta.href}>Jugar ↗</a></div></header>
    <main id="lm-content" className="lm-wrap">
      <section className="lm-hero">
        <div><p className="lm-kicker">{kicker}</p><h1>{title}</h1><p className="lm-intro">{intro}</p><div className="lm-actions"><a className="lm-button" href={cta.href}>{cta.label} <span aria-hidden="true">→</span></a></div></div>
        <figure className="lm-hero-art"><Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 780px) 100vw, 50vw" priority /><figcaption><span>FOTO DOCUMENTAL</span><span><a href={photo.source}>{photo.artist}</a> · <a href={photo.license}>CC BY-SA 4.0</a></span></figcaption></figure>
      </section>
      {children}
    </main>
    <footer className="lm-wrap lm-footer"><a href={aboutPath}>Sobre Lapacho Lab</a><a href={communityUrl}>Formosa.dev</a><a href="/">Mapa de misiones</a></footer>
  </div>;
}
