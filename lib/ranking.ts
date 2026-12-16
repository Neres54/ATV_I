import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";

export type ItemRanking = { username: string; valor: number };

export async function getMaisVistos(): Promise<ItemRanking[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const { data, error } = await getSupabase()
    .from("wrapped")
    .select("username, views")
    .order("views", { ascending: false })
    .limit(10);

  if (error) throw new Error("Erro ao ler o ranking de visualizações.");

  const linhas = (data ?? []) as unknown as { username: string; views: number }[];
  return linhas.map((w) => ({ username: w.username, valor: w.views }));
}

export async function getMaisReagidos(): Promise<ItemRanking[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const { data, error } = await getSupabase()
    .from("wrapped")
    .select("username, reactions(count)");

  if (error) throw new Error("Erro ao ler o ranking de reações.");

  const linhas = (data ?? []) as unknown as {
    username: string;
    reactions: { count: number }[];
  }[];

  return linhas
    .map((w) => ({ username: w.username, valor: w.reactions[0]?.count ?? 0 }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 10);
}