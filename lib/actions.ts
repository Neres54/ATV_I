"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { getSupabase } from "./supabase";
import { getUser, getRepos, getEvents, buscarFresco } from "./github";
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

export type ReagirState = { error: string | null };

const TIPOS = ["fogo", "palmas", "uau"];

export async function reagir(
  _anterior: ReagirState,
  formData: FormData
): Promise<ReagirState> {
  const username = String(formData.get("usuario") ?? "").trim().toLowerCase();
  const kind = String(formData.get("kind") ?? "");

  if (!USUARIO_VALIDO.test(username)) return { error: "Usuário inválido." };
  if (!TIPOS.includes(kind)) return { error: "Reação inválida." };

  const supabase = getSupabase();

  const { data: wrapped, error: erroBusca } = await supabase
    .from("wrapped")
    .select("id")
    .eq("username", username)
    .order("year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (erroBusca || !wrapped) return { error: "Wrapped não encontrado." };

  const { error } = await supabase
    .from("reactions")
    .insert({ wrapped_id: wrapped.id, kind });

  if (error) return { error: "Não foi possível registrar a reação." };

  updateTag(`wrapped-${username}`);
  updateTag("ranking");
  return { error: null };
}

export async function atualizarWrapped(formData: FormData) {
  const username = String(formData.get("usuario") ?? "").trim().toLowerCase();
  if (!USUARIO_VALIDO.test(username)) throw new Error("Usuário inválido.");

  const dados = await buscarFresco(username);
  if (!dados) throw new Error("Usuário não encontrado no GitHub.");

  const data = calcularMetricas(dados.user, dados.repos, dados.events);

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

  if (error) throw new Error("Não foi possível atualizar o Wrapped.");

  updateTag(`github-${username}`);
  updateTag(`wrapped-${username}`);
  updateTag("ranking");
  redirect(`/${username}`);
}