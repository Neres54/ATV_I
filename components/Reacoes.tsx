"use client";

import { useActionState } from "react";
import { reagir } from "@/lib/actions";
import type { Contagem } from "@/lib/reacoes";

const EMOJIS = { fogo: "🔥", palmas: "👏", uau: "😮" } as const;

export default function Reacoes({
  usuario,
  contagem,
}: {
  usuario: string;
  contagem: Contagem;
}) {
  const [state, action, pending] = useActionState(reagir, { error: null });

  return (
    <form action={action} className="mt-4 flex flex-col items-center gap-2">
      <input type="hidden" name="usuario" value={usuario} />
      <div className="flex gap-3">
        {(Object.keys(EMOJIS) as (keyof typeof EMOJIS)[]).map((kind) => (
          <button
            key={kind}
            type="submit"
            name="kind"
            value={kind}
            disabled={pending}
            className="rounded-full border px-4 py-2 disabled:opacity-50"
          >
            {EMOJIS[kind]} {contagem[kind]}
          </button>
        ))}
      </div>
      {pending && <p className="text-sm text-zinc-500">Enviando...</p>}
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}