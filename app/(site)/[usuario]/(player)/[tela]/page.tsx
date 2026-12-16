import Link from "next/link";
import { notFound } from "next/navigation";
import { getWrapped } from "@/lib/wrapped";
import { TELAS, ehTela } from "@/lib/telas";
import { getReacoes } from "@/lib/reacoes";
import Reacoes from "@/components/Reacoes";
import { atualizarWrapped } from "@/lib/actions";

export default async function TelaPage({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {

   new Error("Falha de teste");

  const { usuario, tela } = await params;

  if (!ehTela(tela)) notFound();

  const wrapped = await getWrapped(usuario.toLowerCase());
  if (!wrapped) notFound();

  const { numbers, languages, topRepo, rhythm, profile } = wrapped.data;

  const indice = TELAS.indexOf(tela);
  const anterior = TELAS[indice - 1];
  const proxima = TELAS[indice + 1];
  const base = `/${wrapped.username}`;
  const contagem =
  tela === "resumo" ? await getReacoes(wrapped.id, wrapped.username) : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      {tela === "numeros" && (
        <>
          <h1 className="text-3xl font-bold">Seus números de {wrapped.year}</h1>
          <p className="text-xl">{numbers.publicRepos} repositórios públicos</p>
          <p className="text-xl">{numbers.followers} seguidores</p>
          <p className="text-xl">{numbers.totalStars} estrelas recebidas</p>
        </>
      )}

      {tela === "linguagens" && (
        <>
          <h1 className="text-3xl font-bold">Suas linguagens favoritas</h1>
          {languages.length === 0 ? (
            <p>Nenhuma linguagem encontrada nos seus repositórios.</p>
          ) : (
            <ol className="text-xl">
              {languages.map((l, i) => (
                <li key={l.name}>
                  {i + 1}. {l.name} ({l.count} repositórios)
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {tela === "destaque" && (
        <>
          <h1 className="text-3xl font-bold">Repositório destaque</h1>
          {topRepo ? (
            <>
              <p className="text-2xl font-semibold">{topRepo.name}</p>
              <p className="max-w-md">{topRepo.description ?? "Sem descrição."}</p>
              <p>{topRepo.stars} estrelas</p>
              <a href={topRepo.url} target="_blank" rel="noopener noreferrer" className="underline">
                Abrir no GitHub
              </a>
            </>
          ) : (
            <p>Nenhum repositório público encontrado.</p>
          )}
        </>
      )}

      {tela === "ritmo" && (
        <>
          <h1 className="text-3xl font-bold">Seu ritmo</h1>
          {rhythm.eventsCount === 0 ? (
            <p>Sem atividade pública nos últimos 30 dias.</p>
          ) : (
            <>
              <p className="text-xl">Dia mais ativo: {rhythm.weekday}</p>
              <p className="text-xl">Faixa de horário: {rhythm.period}</p>
              <p>Baseado em {rhythm.eventsCount} eventos.</p>
            </>
          )}
          <p className="max-w-md text-sm text-zinc-500">
            A API do GitHub só devolve os últimos 30 dias de atividade (até 300 eventos),
            então esta tela não cobre o ano inteiro.
          </p>
        </>
      )}

      {tela === "resumo" && (
        <div className="flex flex-col items-center gap-2 rounded-xl border p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.avatarUrl} alt={profile.login} className="h-20 w-20 rounded-full" />
          <h1 className="text-2xl font-bold">{profile.name ?? profile.login}</h1>
          <p>{numbers.publicRepos} repositórios · {numbers.followers} seguidores · {numbers.totalStars} estrelas</p>
          {languages[0] && <p>Linguagem favorita: {languages[0].name}</p>}
          {topRepo && <p>Destaque: {topRepo.name}</p>}
          {rhythm.weekday && <p>Mais ativo: {rhythm.weekday}, {rhythm.period}</p>}
          {contagem && <Reacoes usuario={wrapped.username} contagem={contagem} />}
          <form action={atualizarWrapped}>
            <input type="hidden" name="usuario" value={wrapped.username} />
            <button type="submit" className="mt-2 text-sm underline">
              Atualizar dados do GitHub
            </button>
          </form>
        </div>
)}

      <nav className="flex gap-4">
        {anterior ? <Link href={`${base}/${anterior}`}>← Voltar</Link> : <Link href={base}>← Capa</Link>}
        {proxima && <Link href={`${base}/${proxima}`}>Próxima →</Link>}
      </nav>
    </main>
  );
}