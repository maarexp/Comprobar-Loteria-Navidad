import { Snowflake, Trophy } from "lucide-react";
import { Ranuras } from "./Decimo";
import { clasificarPremio, formatearEuros, formatearHora, principales, textoEstado, type RespuestaResultados } from "@/logica/loteria";

export function Premios({ lista, fallo }: { lista: RespuestaResultados | null; fallo: boolean }) {
  const sorteo = lista?.sorteo;
  const premios = lista?.principales ?? [];
  const total = principales.reduce((sum, grupo) => sum + grupo[2], 0);
  const grupos = principales.map(([nombre, importe, plazas]) => ({
    nombre, importe, plazas,
    numeros: premios.filter(p => clasificarPremio(p.premio).etiqueta === clasificarPremio(importe).etiqueta),
  })).sort((a,b) => Number(!!b.numeros.length) - Number(!!a.numeros.length));

  return (
    <section className="premios" aria-label="Premios principales">
      <header className="marcador">
        <h2><Trophy size={22} aria-hidden /> Premios</h2>
        <strong aria-live="polite">{sorteo?.hayDatos && premios.length + " de " + total}</strong>
      </header>
      <p>{sorteo ? textoEstado(sorteo) : fallo ? "Sin datos" : "Consultando resultados…"}</p>
      {fallo && <p role="alert">No se pudo actualizar. {lista && "Se conserva la última consulta. "}Reintento automático en un minuto.</p>}
      <p>Consulta cada minuto{sorteo && " · Última consulta " + formatearHora(new Date(sorteo.consultado))}</p>
      {grupos.map(({nombre, importe, plazas, numeros}) => (
        <section className="grupo" key={importe} aria-label={nombre}>
          <div className="marcador">
            <h3>{nombre}</h3>
            <strong>{numeros.length} de {plazas}</strong>
          </div>
          <div className="importes">
            <span><b>{importe.toLocaleString("de-DE")} €</b> por décimo</span>
            <span>{formatearEuros(importe * 10)} por serie</span>
          </div>
          <div className="coleccion">
            {numeros.map(({numero}) => (
              <article className="decimo" key={numero} aria-label={nombre + " · " + numero}>
                <div className="decimo__matriz"><span>Navidad</span></div>
                <div className="decimo__cuerpo">
                  <Snowflake className="decimo__marca" aria-hidden />
                  <div className="decimo__cabecera"><span>{clasificarPremio(importe).etiqueta}</span><span>{sorteo?.anio}</span></div>
                  <div className="decimo__numero">
                    <Ranuras valor={numero} girando={false} aterrizaje={1} indiceActivo={null} />
                  </div>
                  <div className="decimo__pie"><span>Por décimo</span><b>{importe.toLocaleString("de-DE")} €</b></div>
                </div>
              </article>
            ))}
            {Array.from({ length: plazas - numeros.length }, (_,i) => (
              <div className="por-salir" key={"hueco-" + i}>
                <Snowflake size={16} aria-hidden />
                {sorteo?.hayDatos && sorteo.estado !== 1 ? "Sin datos" : "Pendiente"}
              </div>
            ))}
          </div>
        </section>
      ))}
      <p>Importes brutos · Una serie incluye diez décimos de cada número.</p>
    </section>
  );
}
