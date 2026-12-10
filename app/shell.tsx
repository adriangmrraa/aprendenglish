"use client";
import Script from "next/script";
import { useState } from "react";

export function GameShell() {
  const [loaded, setLoaded] = useState(false);
  return <>
    <a className="skip" href="#screen" id="skip">Saltar al juego</a>
    <header><div className="top">
      <button className="brand" data-view="home" aria-label="Lapacho Lab"><img src="/formosa.webp" alt="" width={42} height={42}/><span>lapacho<span className="dot">.</span>lab<small>FORMOSA.DEV</small></span></button>
      <div className="topright"><span className="score" id="score"></span><button className="switch" id="switch" type="button" aria-label="Cambiar a ruta para aprender español">Inglés ⇄ Español</button></div>
    </div></header>
    <main id="screen" tabIndex={-1}>
      <a className="mango-link" href="https://zerojsx.com/republica-mango/juego/index.html" target="_blank" rel="noopener noreferrer" aria-label="Jugar República Mango, de Zerojsx (abre en otra pestaña)">
        <span className="mango-icon" aria-hidden="true">✦</span>
        <span className="mango-label"><strong>República Mango</strong><small>Juego formoseño de Zerojsx</small></span>
        <span className="mango-cta" aria-hidden="true">Jugar ↗</span>
      </a>
      <section className="hero"><div className="hero-copy"><div className="eyebrow">Laboratorio bilingüe · Formosa.dev</div><h1>Entrená como <span className="accent">agente.</span></h1><p>Misiones, flujos y práctica de inglés y español.</p></div><div className="hero-art" aria-hidden="true"><img src="/fox.webp" alt="" width={460} height={300}/></div></section>
      <footer className="footer"><a href="/sobre-lapacho">Qué es Lapacho Lab</a></footer>
      <noscript>Activá JavaScript para jugar. Enable JavaScript to play.</noscript>
    </main>
    <nav id="nav" aria-label="Navegación"></nav>
    <dialog id="term" aria-labelledby="term-title"><div id="term-body"></div><button id="close-term" className="secondary" data-close>Cerrar</button></dialog>
    <div id="toast" role="status" aria-live="polite"></div>
    <Script src="/motion.js" strategy="afterInteractive" />
    <Script src="/data.js" strategy="afterInteractive" onReady={()=>setLoaded(true)} />
    {loaded ? <Script src="/app.js" strategy="afterInteractive" /> : null}
    {loaded ? <Script src="/share-card.js" strategy="afterInteractive" /> : null}
  </>;
}
