import { getSupabase } from "@/lib/supabase";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ usuario: string }> }
) {
  const { usuario } = await ctx.params;
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("wrapped")
    .select("id")
    .eq("username", usuario.toLowerCase())
    .order("year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return Response.json({ error: "Erro ao buscar o Wrapped" }, { status: 500 });
  }
  if (!data) {
    return Response.json({ error: "Wrapped não encontrado" }, { status: 404 });
  }

  const { error: rpcError } = await supabase.rpc("increment_views", { w: data.id });

  if (rpcError) {
    return Response.json({ error: "Erro ao registrar visualização" }, { status: 500 });
  }

  return Response.json({ ok: true });
}