"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { getSupabase } from "./supabase";
import { getUser, getRepos, getEvents } from "./github";
import { calcularMetricas } from "./metrics";

export type GerarState = { error: string | null };

const USUARIO_VALIDO = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export async function gerarWrapped(
  _anterior: GerarState,
  formData: FormData
): Promise<GerarState> {
  const username = String(formData.get("usuario") ?? "").trim().toLowerCase();

  if (!USUARIO_VALIDO.test(username)) {
    return { error: "Digite um usuário válido do GitHub." };
  }

  const user = await getUser(username);
  if (!user) return { error: "Usuário não encontrado no GitHub." };

  const [repos, events] = await Promise.all([getRepos(username), getEvents(username)]);
  const data = calcularMetricas(user, repos ?? [], events ?? []);

  const { error } = await getSupabase()
    .from("wrapped")
    .upsert(
      {
        username,
        year: new Date().getFullYear(),
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "username,year" }
    );

  if (error) return { error: "Não foi possível salvar o Wrapped." };

  updateTag(`wrapped-${username}`);
  redirect(`/${username}`);
}