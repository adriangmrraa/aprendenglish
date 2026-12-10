"use client";
import Script from "next/script";
import { useEffect, useState } from "react";

export function GameShell() {
  const [loaded, setLoaded] = useState(false);
  const [bankA, setBankA] = useState(false), [bankB, setBankB] = useState(false);
  const [placesA, setPlacesA] = useState(false), [placesB, setPlacesB] = useState(false);
  const [quizA, setQuizA] = useState(false), [quizB, setQuizB] = useState(false);
  const [phrases, setPhrases] = useState(false), [flows, setFlows] = useState(false);
  const rev = "?v=20261210-expanded-puzzles";
  useEffect(() => {
    const frame = document.getElementById("lapacho-frame");
    let tick = 0;
    const adapt = () => {
      if(tick) cancelAnimationFrame(tick);
      tick = requestAnimationFrame(() => {
        const vv=window.visualViewport;
        if(!frame || (vv && vv.scale > 1.08)) return;
        const h=Math.round(vv?.height ?? window.innerHeight),w=Math.round(vv?.width ?? window.innerWidth);
        if(h<=0||w<=0)return;
        frame.style.setProperty("--game-height",h+"px");
        frame.dataset.tight=w>h&&h<=360?"true":"false";
      });
    };
    adapt();
    window.addEventListener("resize",adapt,{passive:true});
    window.addEventListener("orientationchange",adapt,{passive:true});
    window.visualViewport?.addEventListener("resize",adapt,{passive:true});
    return () => {
      cancelAnimationFrame(tick);
      window.removeEventListener("resize",adapt);
      window.removeEventListener("orientationchange",adapt);
      window.visualViewport?.removeEventListener("resize",adapt);
    };
  }, []);
  return <div id="lapacho-frame" className="game-frame">
    <a className="skip" href="#screen" id="skip">Saltar al juego</a>
    <header><div className="top">
      <button className="brand" data-view="home" aria-label="Lapacho Lab"><img src="/formosa.webp" alt="" width={42} height={42}/><span>lapacho<span className="dot">.</span>lab<small>FORMOSA.DEV</small></span></button>
      <div className="topright"><span className="score" id="score"></span><button className="switch" id="switch" type="button" aria-label="Cambiar a ruta para aprender español">Inglés ⇄ Español</button></div>
    </div></header>
    <main id="screen" tabIndex={-1} data-view="home">
      <a className="mango-link" href="https://zerojsx.com/republica-mango/juego/index.html" target="_blank" rel="noopener noreferrer" aria-label="Jugar República Mango, de Zerojsx (abre en otra pestaña)">
        <span className="mango-icon" aria-hidden="true">✦</span>
        <span className="mango-label"><strong>República Mango</strong><small>Juego formoseño de Zerojsx</small></span>
        <span className="mango-cta" aria-hidden="true">Jugar →</span>
      </a>
      <section className="hero hero-world quiet-home"><div className="hero-copy"><div className="eyebrow">Un juego de Formosa.dev</div><h1>Entrená<br/><span className="accent">como agente.</span></h1><p>Resolvé casos de IA. Practicalos en inglés o español.</p></div></section>
      <footer className="footer home-footer"><a href="/sobre-lapacho">Qué es Lapacho Lab</a></footer>
      <noscript>Activá JavaScript para jugar. Enable JavaScript to play.</noscript>
    </main>
    <nav id="nav" aria-label="Navegación"></nav>
    <dialog id="term" aria-labelledby="term-title"><div id="term-body"></div><button id="close-term" className="secondary" data-close>Cerrar</button></dialog>
    <dialog id="place-viewer" className="place-viewer" aria-labelledby="place-dossier-title">
      <div className="place-viewer-bar">
        <div><span className="place-viewer-kicker">FORMOSA</span><h2 id="place-dossier-title"></h2></div>
        <button id="place-viewer-close" type="button" data-dossier-close aria-label="Cerrar ficha del lugar">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div id="place-viewer-content"></div>
    </dialog>
    <div id="toast" role="status" aria-live="polite"></div>
    <Script src={"/motion.js"+rev} strategy="afterInteractive" />
    <Script src={"/data.js"+rev} strategy="afterInteractive" onReady={()=>setLoaded(true)} />
    {loaded ? <Script src={"/labs-a.js"+rev} strategy="afterInteractive" onReady={()=>setBankA(true)} /> : null}
    {loaded ? <Script src={"/labs-b.js"+rev} strategy="afterInteractive" onReady={()=>setBankB(true)} /> : null}
    {loaded ? <Script src={"/place-dossiers-a.js"+rev} strategy="afterInteractive" onReady={()=>setPlacesA(true)} /> : null}
    {loaded ? <Script src={"/place-dossiers-b.js"+rev} strategy="afterInteractive" onReady={()=>setPlacesB(true)} /> : null}
    {loaded ? <Script src={"/quiz-more-a.js"+rev} strategy="afterInteractive" onReady={()=>setQuizA(true)} /> : null}
    {loaded ? <Script src={"/quiz-more-b.js"+rev} strategy="afterInteractive" onReady={()=>setQuizB(true)} /> : null}
    {loaded ? <Script src={"/phrases-more.js"+rev} strategy="afterInteractive" onReady={()=>setPhrases(true)} /> : null}
    {loaded ? <Script src={"/flows-more.js"+rev} strategy="afterInteractive" onReady={()=>setFlows(true)} /> : null}
    {loaded && bankA && bankB && placesA && placesB && quizA && quizB && phrases && flows ? <Script src={"/app.js"+rev} strategy="afterInteractive" /> : null}
    {loaded ? <Script src={"/share-card.js"+rev} strategy="afterInteractive" /> : null}
  </div>;
}
