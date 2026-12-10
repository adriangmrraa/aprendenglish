import { EditorialPage, editorialMetadata } from "../sobre-lapacho/editorial";
import { aboutPath, banadoPath, costaneraPhoto, englishPath } from "../../lib/site";

const title = "Inglés en Formosa: practicá jugando | Lapacho Lab";
const description = "Juego gratuito para aprender inglés técnico con escenarios de Formosa. Armá frases, escuchá la pronunciación y preparate para una entrevista de tecnología.";
export const metadata = editorialMetadata(englishPath, title, description, costaneraPhoto);

export default function EnglishInFormosa() {
  return <EditorialPage kicker="Inglés técnico · Desde Formosa" title="Aprendé inglés jugando en Formosa." intro="Lapacho Lab es un juego gratuito para practicar inglés técnico con situaciones de desarrollo, automatización e IA. Las misiones recorren lugares de Formosa y la práctica de idiomas se puede empezar directamente, sin saber programar." photo={costaneraPhoto} cta={{ href: "/#ingles", label: "Practicá la primera frase" }}>
    <section className="lm-section" aria-labelledby="lm-english-example">
      <p className="lm-kicker">Ejemplo inicial</p><h2 id="lm-english-example">De palabras sueltas a una frase que podés usar.</h2>
      <div className="lm-example"><strong lang="en">I have an interview today.</strong><p>Tengo una entrevista hoy.</p><p><strong lang="en">Today</strong> significa hoy y suena aproximadamente <b>tu-DÉI</b>. En esta frase va al final. Para practicar, reemplazá <span lang="en">interview</span> por <span lang="en">meeting</span> y decí la frase otra vez.</p></div>
      <div className="lm-example"><strong lang="en">I deploy apps locally.</strong><p>Despliego aplicaciones en local.</p><p>Usá <span lang="en">I</span> seguido del verbo base para contar qué hacés habitualmente. <span lang="en">Locally</span> describe dónde. Si querés hablar de un servidor, probá <span lang="en">on a server</span>.</p></div>
    </section>
    <section className="lm-section" aria-labelledby="lm-english-how">
      <p className="lm-kicker">Cómo se juega</p><h2 id="lm-english-how">Leé, armá, escuchá y volvé a usar.</h2>
      <ol className="lm-steps"><li><span>01</span><h3>Entendé la idea</h3><p>Arrancás con una frase en español, no con una lista sin contexto.</p></li><li><span>02</span><h3>Ordená las piezas</h3><p>Armá la frase en inglés y comprobá el orden. Si no sale, abrí la solución explicada y reintentá.</p></li><li><span>03</span><h3>Decila en voz alta</h3><p>Usá el audio normal o lento si tu navegador tiene voz. Después cambiá un detalle y decila de nuevo.</p></li></ol>
    </section>
    <section className="lm-section" aria-labelledby="lm-english-formosa">
      <p className="lm-kicker">Práctica de tecnología</p><h2 id="lm-english-formosa">El siguiente nivel: explicá tus decisiones.</h2>
      <p className="lm-deck">Cuando te sientas cómodo ordenando frases, aplicalas a un caso. En la Costanera decidís cuándo debe actuar un agente y cuándo tiene que consultar una herramienta. En el <a href={banadoPath}>Bañado La Estrella</a> seguís las señales de un incidente y practicás cómo explicar qué falló. También podés invertir el recorrido con el selector EN ⇄ ES. Es una herramienta de práctica, no un curso presencial ni una certificación de idioma.</p>
      <div className="lm-actions"><a className="lm-button" href="/#ingles">Abrir práctica de idiomas →</a><a className="lm-text-link" href={aboutPath}>Conocer las seis misiones</a></div>
    </section>
  </EditorialPage>;
}
