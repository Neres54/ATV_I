import { Suspense } from "react";
import Link from "next/link";
import { getMaisVistos, getMaisReagidos } from "@/lib/ranking";
import type { ItemRanking } from "@/lib/ranking";

function Lista({ itens, unidade }: { itens: ItemRanking[]; unidade: string }) {
  if (itens.length === 0) return <p>Nenhum Wrapped ainda.</p>;

  return (
    <ol className="flex flex-col gap-1">
      {itens.map((item, i) => (
        <li key={item.username}>
          {i + 1}.{" "}
          <Link href={`/${item.username}`} className="underline">
            {item.username}
          </Link>{" "}
          ({item.valor} {unidade})
        </li>
      ))}
    </ol>
  );
}

async function MaisVistos() {
  const itens = await getMaisVistos();
  return <Lista itens={itens} unidade="visualizações" />;
}

async function MaisReagidos() {
  const itens = await getMaisReagidos();
  return <Lista itens={itens} unidade="reações" />;
}

export default function Ranking() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-3xl font-bold">Ranking</h1>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-xl font-semibold">Mais vistos</h2>
          <Suspense fallback={<p>Carregando...</p>}>
            <MaisVistos />
          </Suspense>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-semibold">Mais reagidos</h2>
          <Suspense fallback={<p>Carregando...</p>}>
            <MaisReagidos />
          </Suspense>
        </section>
      </div>

      <Link href="/" className="underline">
        ← Início
      </Link>
    </main>
  );
}