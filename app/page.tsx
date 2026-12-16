import GerarForm from "@/components/GerarForm";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold">GitHub Wrapped</h1>
      <GerarForm />
    </main>
  );
}