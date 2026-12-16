import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWrapped } from "@/lib/wrapped";

export default function Capa({ params }: { params: Promise<{ usuario: string }> }) {
  return (
    <Suspense fallback={<p className="p-6">Carregando...</p>}>
      <CapaConteudo params={params} />
    </Suspense>
  );
}

async function CapaConteudo({ params }: { params: Promise<{ usuario: string }> }) {
  const { usuario } = await params;
  const wrapped = await getWrapped(usuario.toLowerCase());

  if (!wrapped) notFound();

  const { profile } = wrapped.data;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={profile.avatarUrl} alt={profile.login} className="h-32 w-32 rounded-full" />
      <h1 className="text-3xl font-bold">{profile.name ?? profile.login}</h1>
      <p className="text-zinc-500">Seu Wrapped de {wrapped.year}</p>
      <Link
        href={`/${wrapped.username}/numeros`}
        className="rounded bg-black px-6 py-2 text-white"
      >
        Começar
      </Link>
    </main>
  );
}