import type { GitHubUser, GitHubRepo, GitHubEvent } from "./github";

export type WrappedData = {
  profile: { login: string; name: string | null; avatarUrl: string };
  numbers: { publicRepos: number; followers: number; totalStars: number };
  languages: { name: string; count: number }[];
  topRepo: {
    name: string;
    description: string | null;
    url: string;
    stars: number;
  } | null;
  rhythm: {
    eventsCount: number;
    weekday: string | null;
    period: string | null;
  };
};

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

function periodoDoDia(hora: number) {
  if (hora < 6) return "madrugada";
  if (hora < 12) return "manhã";
  if (hora < 18) return "tarde";
  return "noite";
}

function maisFrequente(valores: string[]) {
  const contagem = new Map<string, number>();
  for (const v of valores) contagem.set(v, (contagem.get(v) ?? 0) + 1);
  return [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function calcularMetricas(
  user: GitHubUser,
  repos: GitHubRepo[],
  events: GitHubEvent[]
): WrappedData {
  const totalStars = repos.reduce((soma, r) => soma + r.stargazers_count, 0);

  const porLinguagem = new Map<string, number>();
  for (const r of repos) {
    if (r.language) porLinguagem.set(r.language, (porLinguagem.get(r.language) ?? 0) + 1);
  }
  const languages = [...porLinguagem.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const destaque = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];

  // Horário de Brasília (UTC-3), simplificado
  const datas = events.map((e) => new Date(new Date(e.created_at).getTime() - 3 * 3600 * 1000));

  return {
    profile: { login: user.login, name: user.name, avatarUrl: user.avatar_url },
    numbers: { publicRepos: user.public_repos, followers: user.followers, totalStars },
    languages,
    topRepo: destaque
      ? {
          name: destaque.name,
          description: destaque.description,
          url: destaque.html_url,
          stars: destaque.stargazers_count,
        }
      : null,
    rhythm: {
      eventsCount: events.length,
      weekday: maisFrequente(datas.map((d) => DIAS[d.getUTCDay()])),
      period: maisFrequente(datas.map((d) => periodoDoDia(d.getUTCHours()))),
    },
  };
}