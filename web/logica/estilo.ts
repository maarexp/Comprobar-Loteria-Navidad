import type { CSSProperties } from "react";

/** Une clases CSS ignorando las vacías */
export function cls(...clases: Array<string | false | null | undefined>): string {
  return clases.filter(Boolean).join(" ");
}

/** Variables CSS en línea con tipado */
export function vars(variables: Record<`--${string}`, string | number>): CSSProperties {
  return variables as CSSProperties;
}
