import type { Metadata } from "next";
import Image from "next/image";
import { aboutPath, banadoPath, communityUrl, costaneraPhoto, englishPath, landingDescription, landingTitle, siteUrl } from "../../lib/site";
import "./marketing.css";

const url = siteUrl + aboutPath;
const photo = costaneraPhoto;
export const metadata: Metadata = {
  title: landingTitle,
  description: landingDescription,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "es_AR", siteName: "Lapacho Lab", url, title: landingTitle, description: landingDescription, images: [{ url: siteUrl + photo.src, width: photo.width, height: photo.height, alt: photo.alt }] },
  twitter: { card: "summary_large_image", title: landingTitle, description: landingDescription, images: [{ url: siteUrl + photo.src, alt: photo.alt }] },
};

const missions = [
  ["01", "Agentes en acción", "Elegí cuándo responde el agente, cuándo usa una herramienta y cuándo deriva una decisión a una persona."],
  ["02", "Entorno agéntico", "Coordiná dos agentes sin pisar cambios y guardá decisiones útiles sin exponer credenciales."],
  ["03", "Integraciones reales", "Conectá agenda, mensajes, pagos y CRM. Probá qué pasa con eventos repetidos o fuera de orden."],
  ["04", "De local a producción", "Elegí infraestructura según la carga, verificá un despliegue y prepará una forma de volver atrás."],
  ["05", "Sala de incidentes", "Seguí la evidencia, aislá una falla y comprobá que corregirla no rompa lo que ya funcionaba."],
  ["06", "Entrevista técnica", "Defendé tus decisiones: qué entregarías primero, qué medirías y cómo explicarías el resultado."],
];

const faqs = [
  ["¿Qué es Lapacho Lab?", "Es un laboratorio gratuito y bilingüe de Formosa.dev. En el navegador resolvés misiones sobre agentes de IA y practicás cómo explicar tus decisiones en inglés técnico o en español."],
  ["¿Para quién es?", "Para quienes están empezando con agentes, desarrolladores que quieren practicar decisiones de producción y personas que se preparan para una entrevista técnica."],
  ["¿Necesito instalar algo o crear una cuenta?", "No. Podés jugar desde el navegador sin instalar nada ni crear una cuenta. El progreso se guarda en ese navegador; no se sincroniza entre dispositivos."],
  ["¿Cómo se practican inglés y español?", "Podés cambiar de ruta durante el juego. Armás frases de uso técnico, escuchás pronunciaciones cuando tu navegador admite voz y consultás ejemplos en el glosario."],
  ["¿Los ejercicios hacen cambios reales?", "No. Los casos usan datos de ejemplo y prueban tus decisiones frente a situaciones simuladas, como un turno rechazado o un evento de pago repetido."],
  ["¿Qué es Formosa.dev?", "Es una comunidad tecnológica de Formosa, Argentina, que conecta personas interesadas en desarrollo, automatización e inteligencia artificial mediante actividades y proyectos colaborativos."],
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": communityUrl + "#org", name: "Formosa.dev", url: communityUrl },
    { "@type": "WebApplication", "@id": siteUrl + "/#lapacho", url: siteUrl + "/", name: "Lapacho Lab", description: landingDescription, applicationCategory: "EducationalApplication", operatingSystem: "Web browser", inLanguage: ["es-AR", "en"], isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" }, publisher: { "@id": communityUrl + "#org" } },
    { "@type": "FAQPage", "@id": url + "#faq", url, inLanguage: "es-AR", mainEntity: faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
  ],
};

export default function AboutLapacho() {
  return <div className="lapacho-marketing">
    <a className="lm-skip" href="#lm-content">Ir al contenido</a>
    <header className="lm-header"><div className="lm-wrap lm-top">
      <a className="lm-brand" href="/" aria-label="Lapacho Lab, volver al juego">
        <Image src="/formosa.webp" alt="" width={40} height={40} />
        <span>Lapacho<span className="lm-pink">.</span>Lab <small>FORMOSA.DEV</small></span>
      </a>
      <div className="lm-header-links" aria-label="Enlaces de Lapacho Lab">
        <a className="lm-text-link" href="#misiones">Misiones</a><a className="lm-button lm-button-small" href="/">Entrá al juego ↗</a>
      </div>
    </div></header>
    <main className="lm-wrap" id="lm-content">
      <section className="lm-hero">
        <div className="lm-hero-copy">
          <p className="lm-kicker">Laboratorio bilingüe · Formosa, Argentina</p>
          <h1>Aprendé a trabajar con <em>agentes de IA.</em></h1>
          <p className="lm-intro">Lapacho Lab es un juego gratuito de Formosa.dev. Resolvé situaciones de trabajo en seis misiones y practicá cómo explicar tus decisiones técnicas en inglés o en español.</p>
          <div className="lm-actions"><a className="lm-button" href="/">Empezá a jugar <span aria-hidden="true">→</span></a><a className="lm-text-link" href="#como-funciona">Cómo funciona</a></div>
          <p className="lm-fine">Sin cuenta · Sin instalar nada · Progreso en este navegador</p>
        </div>
        <figure className="lm-hero-art">
          <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes="(max-width: 780px) 100vw, 50vw" priority />
          <figcaption><span>01 / COSTANERA DE FORMOSA</span><span>Foto real · <a href={photo.source}>CeElizabethMA</a> · <a href={photo.license}>CC BY-SA 4.0</a></span></figcaption>
        </figure>
      </section>
      <section className="lm-section" id="como-funciona" aria-labelledby="lm-how">
        <p className="lm-kicker">Cómo funciona</p>
        <h2 id="lm-how">Tomá una decisión. Ponela a prueba.</h2>
        <p className="lm-deck">Un turno se guardó, pero no llegó el aviso. ¿Qué revisarías? Cada misión tiene diez casos prácticos. Probá tu solución, revisá qué requisitos cumple y ganá 15 XP cuando la resolvés sin ayuda. Por ejemplo, decidís cuándo usar RAG para consultar documentos y cuándo usar una API para obtener disponibilidad real. Si algo falla, podés cambiar tu decisión o ver la solución explicada.</p>
        <ol className="lm-steps">
          <li><span>01</span><h3>Elegí una misión</h3><p>Arrancá por el tema que necesitás practicar, desde la primera integración hasta un despliegue en producción.</p></li>
          <li><span>02</span><h3>Probá tu solución</h3><p>Los casos te devuelven resultados por requisito, incluso cuando hay un fallo o un reintento.</p></li>
          <li><span>03</span><h3>Explicá lo que hiciste</h3><p>Armá frases, escuchá cómo suenan y aprendé el vocabulario que usarías en una entrevista o en el trabajo.</p></li>
        </ol>
      </section>
      <section className="lm-section lm-missions" id="misiones" aria-labelledby="lm-missions">
        <p className="lm-kicker">Mapa de entrenamiento</p>
        <h2 id="lm-missions">Seis misiones, de la idea a producción.</h2>
        <ol className="lm-mission-list">{missions.map(([number, title, description]) => <li key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
      </section>
      <section className="lm-section" aria-labelledby="lm-formosa-landscape">
        <p className="lm-kicker">Formosa en el juego</p><h2 id="lm-formosa-landscape">Del río a la Sala de incidentes.</h2>
        <p className="lm-deck">La Costanera abre el recorrido. Después pasás por la Estación Formosa, el puente sobre el Riacho Formosa y Laguna Oca. En el Bañado La Estrella, al norte de Las Lomitas, el paisaje inspira un caso de diagnóstico: una reserva existe, pero la notificación no llega. La Plaza San Martín cierra el mapa con una entrevista técnica.</p>
        <div className="lm-actions"><a className="lm-text-link" href={banadoPath}>Bañado La Estrella: foto real y misión →</a><a className="lm-text-link" href={englishPath}>Aprender inglés jugando en Formosa →</a></div>
      </section>
      <section className="lm-section lm-community" id="formosa-dev" aria-labelledby="lm-community">
        <div><p className="lm-kicker">Hecho en Formosa</p><h2 id="lm-community">Una comunidad que aprende construyendo.</h2><p>Formosa.dev reúne a personas que se interesan por el desarrollo, la automatización y la IA. Lapacho Lab es un proyecto de la comunidad: usa la geografía de Formosa para situar lo que normalmente se enseña en abstracto.</p><a className="lm-text-link" href={communityUrl}>Conocé Formosa.dev <span aria-hidden="true">↗</span></a></div>
        <Image src="/formosa.webp" alt="Logo de Formosa.dev" width={156} height={156} />
      </section>
      <section className="lm-section lm-faq" aria-labelledby="lm-faq" id="faq">
        <p className="lm-kicker">Preguntas frecuentes</p><h2 id="lm-faq">Antes de empezar.</h2>
        {faqs.map(([question, answer]) => <div className="lm-answer" key={question}><h3>{question}</h3><p>{answer}</p></div>)}
      </section>
      <section className="lm-section lm-final" aria-labelledby="lm-now"><div><p className="lm-kicker">Primera misión</p><h2 id="lm-now">Un agente, una agenda y una decisión.</h2></div><a className="lm-button" href="/">Entrá al laboratorio <span aria-hidden="true">→</span></a></section>
    </main>
    <footer className="lm-wrap lm-footer"><a href={communityUrl}>Formosa.dev</a><span>Lapacho Lab · Formosa, Argentina</span><a href="#lm-content">Volver arriba ↑</a></footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  </div>;
}
