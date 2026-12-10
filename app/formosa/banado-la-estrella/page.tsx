import { EditorialPage, editorialMetadata } from "../../sobre-lapacho/editorial";
import { aboutPath, banadoPath, banadoPhoto, englishPath } from "../../../lib/site";

const title = "Bañado La Estrella, Formosa | Misión de Lapacho Lab";
const description = "Conocé el Bañado La Estrella en Formosa y jugá la misión ambientada en este humedal. Una foto real y un caso práctico de diagnóstico de incidentes con IA.";
export const metadata = editorialMetadata(banadoPath, title, description, banadoPhoto);

export default function BanadoLaEstrella() {
  return <EditorialPage kicker="Formosa · Escenario de misión 05" title="Bañado La Estrella." intro="Un humedal del oeste de Formosa, cerca de Las Lomitas, inspira la Sala de incidentes de Lapacho Lab. En el juego, usás evidencia para averiguar por qué algunas notificaciones no llegan." photo={banadoPhoto} cta={{ href: "/#banado-la-estrella", label: "Jugá la misión del Bañado" }}>
    <section className="lm-section" aria-labelledby="lm-banado-real">
      <p className="lm-kicker">El lugar real</p><h2 id="lm-banado-real">Agua y paisaje formoseño.</h2>
      <p className="lm-deck">El Bañado La Estrella se extiende en el centro-oeste de Formosa, al norte de Las Lomitas. Las aguas del río Pilcomayo alimentan este sistema de humedales. En Lapacho Lab se muestran por separado la foto documental y la ambientación que se creó para el juego: la segunda interpreta el paisaje, no reemplaza una foto del lugar.</p>
      <a className="lm-text-link" href="https://m.formosa.gob.ar/noticia/9131/211/anuncian_pronta_activacion_ciclica_del_sistema_hidrico_provincial">Fuente sobre el humedal: Gobierno de Formosa ↗</a>
    </section>
    <section className="lm-section" aria-labelledby="lm-banado-lab">
      <p className="lm-kicker">Sala de incidentes</p><h2 id="lm-banado-lab">Se guardó el turno. ¿Por qué no llegó el aviso?</h2>
      <p className="lm-deck">La misión te pone frente a ese incidente. El caso práctico te pide elegir evidencia que vincule la reserva con el intento de envío, decidir cuándo tiene sentido reintentar y cubrir tanto la entrega normal como el reenvío sin duplicados. La devolución muestra qué pasó con cada requisito usando datos de ejemplo.</p>
      <div className="lm-example"><strong lang="en">I check what failed before I retry.</strong><p>Reviso qué falló antes de reintentar.</p><p><span lang="en">Before</span> marca qué sucede primero; <span lang="en">retry</span> es volver a intentar una operación. Probá explicar por qué reintentás un error temporal y revisás un destinatario inválido en lugar de insistir.</p></div>
      <div className="lm-actions"><a className="lm-button" href="/#banado-la-estrella">Abrir misión 05 →</a><a className="lm-text-link" href={englishPath}>Practicar inglés en el juego</a></div>
    </section>
    <section className="lm-section" aria-labelledby="lm-banado-places">
      <p className="lm-kicker">Seguí recorriendo</p><h2 id="lm-banado-places">Otros lugares en Lapacho Lab.</h2>
      <p className="lm-deck">La Costanera, la Estación Formosa, el puente sobre el Riacho Formosa, Laguna Oca y la Plaza San Martín completan el mapa de escenarios. Cada uno acompaña una forma distinta de practicar tecnología, desde separar el trabajo entre agentes hasta mostrar un proyecto en una entrevista.</p>
      <a className="lm-text-link" href={aboutPath + "#misiones"}>Ver el mapa completo de misiones →</a>
    </section>
  </EditorialPage>;
}
