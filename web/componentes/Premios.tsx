import { clasificarPremio, formatearEuros, formatearHora, principales, textoEstado, type RespuestaResultados } from "@/logica/loteria";

export function Premios({ lista, fallo }: { lista: RespuestaResultados | null; fallo: boolean }) {
  const sorteo = lista?.sorteo;
  const premios = lista?.principales ?? [];
  const total = principales.reduce((sum, grupo) => sum + grupo[2], 0);
  return (
    <section className="premios" aria-label="Premios principales">
      <header>
        <h2>Premios principales</h2>
        <strong aria-live="polite">{sorteo?.hayDatos ? premios.length + " de " + total : ""}</strong>
      </header>
      <p>{sorteo ? textoEstado(sorteo) : fallo ? "Sin datos" : "Consultando resultados…"}</p>
      {fallo && <p role="alert">No se pudo actualizar. {lista && "Se muestra la última consulta guardada. "}Reintento automático en un minuto.</p>}
      {principales.map(([nombre, importe, plazas]) => {
        const numeros = premios.filter(p => clasificarPremio(p.premio).etiqueta === clasificarPremio(importe).etiqueta);
        return (
          <div className="premios__fila" key={importe}>
            <div><h3>{nombre}</h3><span>{formatearEuros(importe)}</span></div>
            <div className="premios__bolas">
              {numeros.map(p => <b key={p.numero}>{p.numero}</b>)}
              {numeros.length < plazas && <small>{numeros.length ? (plazas - numeros.length) + " pendientes" : "Pendiente"}</small>}
            </div>
          </div>
        );
      })}
      <p>Importes brutos por décimo · Consulta cada minuto</p>
      {sorteo && <p>Última consulta a las {formatearHora(new Date(sorteo.consultado))}</p>}
    </section>
  );
}
