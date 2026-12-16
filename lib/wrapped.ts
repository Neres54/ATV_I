import { cacheLife, cacheTag } from "next/cache";
import { getSupabase } from "./supabase";
import type { WrappedData } from "./metrics";

export type WrappedRow = {
  id: string;
  username: string;
  year: number;
  data: WrappedData;
  views: number;
};

export async function getWrapped(username: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`wrapped-${username}`);

  const { data, error } = await getSupabase()
    .from("wrapped")
    .select("*")
    .eq("username", username)
    .order("year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("Erro ao ler o Wrapped do banco.");
  return data as WrappedRow | null;
}