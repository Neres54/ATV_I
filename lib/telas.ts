export const TELAS = ["numeros", "linguagens", "destaque", "ritmo", "resumo"] as const;

export type Tela = (typeof TELAS)[number];

export function ehTela(valor: string): valor is Tela {
  return (TELAS as readonly string[]).includes(valor);
}