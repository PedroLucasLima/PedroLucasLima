import { mkdir, writeFile } from "node:fs/promises";

const username = "PedroLucasLima";
const headers = { "User-Agent": "profile-cards-bot" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`GitHub API ${response.status}: ${url}`);
  return response.json();
}

const [user, repos, events, commits] = await Promise.all([
  get(`https://api.github.com/users/${username}`),
  get(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`),
  get(`https://api.github.com/users/${username}/events/public?per_page=100`),
  get(`https://api.github.com/repos/${username}/${username}/commits?per_page=6`)
]);
const languages = {};
for (const repo of repos.filter(r => !r.fork)) {
  const data = await get(repo.languages_url);
  for (const [name, bytes] of Object.entries(data)) languages[name] = (languages[name] || 0) + bytes;
}
const total = Object.values(languages).reduce((a,b)=>a+b,0) || 1;
const languageShare = Object.entries(languages).map(([name,bytes])=>({name,percent:Math.round(bytes/total*1000)/10})).sort((a,b)=>b.percent-a.percent);
const stats = {
  username, fetchedAt: new Date().toISOString(),
  publicRepos: user.public_repos, followers: user.followers, following: user.following,
  publicEvents: events.length,
  commits: commits.map(c => ({sha:c.sha.slice(0,7), message:c.commit.message.split("\\n")[0], date:c.commit.author.date})),
  eventTypes: events.reduce((a,e)=>(a[e.type]=(a[e.type]||0)+1,a),{}),
  languages: languageShare.slice(0,6),
  projects: repos.filter(r=>["trabalho-trilhas-django","universo-if-avalia"].includes(r.name)).map(r=>({name:r.name,url:r.html_url,description:r.description||"Projeto pessoal"}))
};
await mkdir("profile/data",{recursive:true});
await writeFile("profile/data/github.json", JSON.stringify(stats,null,2)+"\n");
console.log("Dados públicos atualizados:", stats);
