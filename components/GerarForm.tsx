"use client";

import { useActionState } from "react";
import { gerarWrapped } from "@/lib/actions";

export default function GerarForm() {
  const [state, action, pending] = useActionState(gerarWrapped, { error: null });

  return (
    <form action={action} className="flex flex-col gap-3 w-full max-w-sm">
      <input
        name="usuario"
        placeholder="usuário do GitHub"
        required
        className="border rounded px-3 py-2 text-black"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {pending ? "Gerando..." : "Gerar Wrapped"}
      </button>
      {state.error && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}