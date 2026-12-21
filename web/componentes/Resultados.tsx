"use client";

import { Clock, Info, Radio, Snowflake, Trophy } from "lucide-react";
import { clasificarPremio, estadoNumero, textoEstado, type InfoSorteo } from "@/logica/loteria";
import { cls } from "@/logica/estilo";
import { Contador } from "./Contador";

/** Indica de qué sorteo son los resultados y avisa si no son los de este año */
export function NotaAnio({ sorteo }: { sorteo: InfoSorteo }) {
  if (!sorteo.hayDatos || sorteo.anio === null) return null;
  const antiguo = sorteo.anio < sorteo.anioEnCurso;
  return (
    <div className={cls("nota-anio", antiguo && "nota-anio--aviso")}>
      <Info aria-hidden="true" />
      <p>
        {textoEstado(sorteo)}.{" "}
        <a href="https://www.loteriasyapuestas.es/es/navidad/comprobar">Comprobar en la lista oficial</a>.
        {antiguo && (
          <>
            {" "}
            Si tu décimo es del sorteo de {sorteo.anioEnCurso}, vuelve a partir del 22 de diciembre a
            las 9:00 o activa el seguimiento en directo.
          </>
        )}
      </p>
    </div>
  );
}

/** Tarjeta cuando aún no hay datos del sorteo */
export function ResultadoEspera({
  sorteo,
  onIrADirecto,
}: {
  sorteo: InfoSorteo;
  onIrADirecto: () => void;
}) {
  return (
    <div className="resultado resultado--espera">
      <div className="resultado__icono">
        <Clock aria-hidden="true" />
      </div>
      <h3 className="resultado__titulo">Aún no se puede comprobar</h3>
      <p className="resultado__texto">
        {sorteo.estado === 0
          ? `El sorteo de ${sorteo.anioEnCurso} empieza el 22 de diciembre a las 9:00.`
          : `Todavía no hay resultados verificados del sorteo de ${sorteo.anioEnCurso}. Vuelve a intentarlo más tarde.`}
      </p>
      <button type="button" className="boton boton--fantasma" onClick={onIrADirecto}>
        <Radio aria-hidden="true" /> Seguir el sorteo en directo
      </button>
    </div>
  );
}

/** Resultado de un único décimo */
export function ResultadoUno({
  numero,
  premio,
  sorteo,
}: {
  numero: string;
  premio: number;
  sorteo: InfoSorteo;
}) {
  const categoria = clasificarPremio(premio);

  if (estadoNumero(sorteo, premio) === "pendiente") {
    return (
      <div className="resultado resultado--espera">
        <div className="resultado__icono"><Clock aria-hidden="true" /></div>
        <h3 className="resultado__titulo">Todavía no figura entre los números premiados</h3>
        <p className="resultado__texto">
          El sorteo sigue en curso. El <strong className="cifra">{numero}</strong> aún puede aparecer.
        </p>
        <NotaAnio sorteo={sorteo} />
      </div>
    );
  }

  if (premio <= 0) {
    return (
      <div className="resultado resultado--nada">
        <div className="resultado__icono">
          <Snowflake aria-hidden="true" />
        </div>
        <h3 className="resultado__titulo">Sin premio esta vez</h3>
        <p className="resultado__texto">
          El <strong className="cifra">{numero}</strong> no ha sido premiado en el sorteo de{" "}
          {sorteo.anio}.
        </p>
        <p className="resultado__consuelo">Lo importante es la salud.</p>
        <NotaAnio sorteo={sorteo} />
      </div>
    );
  }

  return (
    <div className={cls("resultado", "resultado--premio", `resultado--${categoria.nivel}`)}>
      <div className="resultado__icono">
        <Trophy aria-hidden="true" />
      </div>
      <p className="resultado__antetitulo">¡Número premiado!</p>
      <h3 className="resultado__categoria">{categoria.etiqueta}</h3>
      <p className="resultado__importe">
        <Contador valor={premio} />
        <small>por décimo</small>
      </p>
      <p className="resultado__texto">
        <strong className="cifra">{numero}</strong>
        {categoria.detalle && ` · ${categoria.detalle}`} · importe bruto
      </p>
      <NotaAnio sorteo={sorteo} />
    </div>
  );
}
