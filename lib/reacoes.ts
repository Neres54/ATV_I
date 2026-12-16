import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";

export type Contagem = { fogo: number; palmas: number; uau: number };

export async function getReacoes(wrappedId: string, username: string): Promise<Contagem> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`wrapped-${username}`);

  const { data, error } = await getSupabase()
    .from("reactions")
    .select("kind")
    .eq("wrapped_id", wrappedId);

  if (error) throw new Error("Erro ao ler as reações.");

  const contagem: Contagem = { fogo: 0, palmas: 0, uau: 0 };
  for (const r of data ?? []) contagem[r.kind as keyof Contagem]++;
  return contagem;
}