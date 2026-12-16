import { Suspense } from "react";
import Link from "next/link";
import GerarForm from "@/components/GerarForm";
import { getMaisVistos } from "@/lib/ranking";

async function MaisVistosHome() {
  const itens = await getMaisVistos();
  if (itens.length === 0) return <p>Nenhum Wrapped ainda.</p>;

  return (
    <ol className="flex flex-col gap-1">
      {itens.slice(0, 5).map((item, i) => (
        <li key={item.username}>
          {i + 1}.{" "}
          <Link href={`/${item.username}`} className="underline">
            {item.username}
          </Link>{" "}
          ({item.valor} visualizações)
        </li>
      ))}
    </ol>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold">GitHub Wrapped</h1>
      <GerarForm />

      <section className="flex flex-col items-center gap-2">
        <h2 className="text-xl font-semibold">Mais vistos</h2>
        <Suspense fallback={<p>Carregando...</p>}>
          <MaisVistosHome />
        </Suspense>
        <Link href="/ranking" className="underline">
          Ver ranking completo
        </Link>
      </section>
    </main>
  );
}