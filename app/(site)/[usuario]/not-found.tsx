import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Wrapped não encontrado</h1>
      <p>Esse usuário ainda não tem um Wrapped gerado.</p>
      <Link href="/" className="rounded bg-black px-4 py-2 text-white">
        Gerar um Wrapped
      </Link>
    </main>
  );
}