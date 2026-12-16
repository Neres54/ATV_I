import { getWrapped } from "@/lib/wrapped";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ usuario: string }> }
) {
  const { usuario } = await ctx.params;

  try {
    const wrapped = await getWrapped(usuario.toLowerCase());

    if (!wrapped) {
      return Response.json({ error: "Wrapped não encontrado" }, { status: 404 });
    }

    return Response.json(wrapped);
  } catch {
    return Response.json({ error: "Erro ao ler o Wrapped" }, { status: 500 });
  }
}