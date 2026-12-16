"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Algo deu errado</h1>
      <p>{error.message}</p>
      <button onClick={() => reset()} className="rounded bg-black px-4 py-2 text-white">
        Tentar de novo
      </button>
    </main>
  );
}