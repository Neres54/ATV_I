import { cacheLife, cacheTag } from "next/cache";

const API = "https://api.github.com";

export type GitHubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
};

export type GitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
};

export type GitHubEvent = { type: string; created_at: string };

async function gh<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    },
  });

  if (res.status === 404) return null; // usuário não existe
  if (res.status === 403 || res.status === 429) {
    throw new Error("Limite da API do GitHub atingido. Tente de novo mais tarde.");
  }
  if (!res.ok) throw new Error(`Erro do GitHub: ${res.status}`);

  return res.json() as Promise<T>;
}

export async function getUser(username: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`github-${username}`);
  return gh<GitHubUser>(`/users/${username}`);
}

export async function getRepos(username: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`github-${username}`);
  return gh<GitHubRepo[]>(`/users/${username}/repos?per_page=100`);
}

export async function getEvents(username: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`github-${username}`);
  return gh<GitHubEvent[]>(`/users/${username}/events/public?per_page=100`);
}

export async function buscarFresco(username: string) {
  const user = await gh<GitHubUser>(`/users/${username}`);
  if (!user) return null;

  const [repos, events] = await Promise.all([
    gh<GitHubRepo[]>(`/users/${username}/repos?per_page=100`),
    gh<GitHubEvent[]>(`/users/${username}/events/public?per_page=100`),
  ]);

  return { user, repos: repos ?? [], events: events ?? [] };
}