import { readFile, mkdir, writeFile } from "node:fs/promises";
const config = JSON.parse(await readFile("profile/config.json","utf8"));
let data = {};
try { data = JSON.parse(await readFile("profile/data/github.json","utf8")); } catch {}
await mkdir("profile/cards",{recursive:true});
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const red="#E1141A";
function svg(title,body,dark=true,height=180){
 const bg=dark?"#111214":"#FBF3EC", fg=dark?"#F5F5F5":"#211A1C", muted=dark?"#A9A8B8":"#725E5A";
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="${height}" viewBox="0 0 1280 ${height}" role="img" aria-labelledby="title desc"><title id="title">${esc(title)}</title><desc id="desc">Cartão de perfil animado em quadrados.</desc><defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="12" height="12" rx="2" fill="${red}" opacity=".12"/></pattern></defs><rect width="1280" height="${height}" rx="16" fill="${bg}" stroke="${dark?"#343238":"#EAD3CC"}"/><rect width="1280" height="${height}" rx="16" fill="url(#grid)"/><text x="28" y="38" fill="${red}" font-family="monospace" font-size="22" font-weight="bold">${esc(title)}</text>${body.replaceAll("{{fg}}",fg).replaceAll("{{muted}}",muted)}<style>.pixel{animation:blink 12s steps(1,end) infinite}@keyframes blink{0%,10%,100%{opacity:.25}5%{opacity:1}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style></svg>`;
}
for (const dark of [true,false]) {
 const suffix=dark?"dark":"light";
 const about=(data.commits||[]).map(c=>`${c.sha}  ${c.message}`);
 await writeFile(`profile/cards/about-${suffix}.svg`,svg("about // git log",about.map((s,i)=>`<circle cx="40" cy="${76+i*30}" r="6" fill="${red}"/><text x="62" y="${82+i*30}" fill="{{fg}}" font-family="monospace" font-size="18">${esc(s)}</text>`).join(""),dark,180));
 const stack=(config.stack||[]).slice(0,12);
 await writeFile(`profile/cards/stack-${suffix}.svg`,svg("stack // tools",stack.map((s,i)=>{const x=28+(i%6)*205,y=58+Math.floor(i/6)*54;return `<rect x="${x}" y="${y}" width="188" height="42" rx="8" fill="${dark?"#1E1D22":"#FFF9F5"}" stroke="${red}" stroke-opacity=".35"/><text x="${x+94}" y="${y+27}" text-anchor="middle" fill="{{fg}}" font-family="monospace" font-size="17">${esc(s)}</text>`}).join(""),dark,180));
 const statItems=[["Repos",data.publicRepos??"—"],["Followers",data.followers??"—"],["Following",data.following??"—"],["Eventos públicos",data.publicEvents??"—"]];
 await writeFile(`profile/cards/stats-${suffix}.svg`,svg("stats // GitHub",statItems.map(([k,v],i)=>{const x=28+i*310;return `<text x="${x}" y="100" fill="${red}" font-family="monospace" font-size="32" font-weight="bold">${esc(v)}</text><text x="${x}" y="132" fill="{{muted}}" font-family="monospace" font-size="17">${esc(k)}</text>`}).join(""),dark,160));
 const langs=data.languages||[];
 const total=langs.reduce((n,l)=>n+l.percent,0)||1;
 let x=28;
 const bars=langs.map(l=>{const w=1200*l.percent/total;const el=`<rect x="${x}" y="65" width="${Math.max(2,w-4)}" height="22" rx="3" fill="${red}"/><text x="${x}" y="120" fill="{{fg}}" font-family="monospace" font-size="15">${esc(l.name)} ${l.percent}%</text>`;x+=w;return el}).join("");
 await writeFile(`profile/cards/languages-${suffix}.svg`,svg("languages // bytes by language",bars,dark,160));
 const projects=(config.projects||[]).slice(0,4);
 const projectBody=projects.map((p,i)=>{const x=28+(i%2)*615,y=58+Math.floor(i/2)*54;return `<rect x="${x}" y="${y}" width="585" height="42" rx="8" fill="${dark?"#1E1D22":"#FFF9F5"}" stroke="${red}" stroke-opacity=".4"/><text x="${x+16}" y="${y+18}" fill="{{fg}}" font-family="monospace" font-size="16">${esc(p.name)}</text><text x="${x+16}" y="${y+34}" fill="{{muted}}" font-family="monospace" font-size="12">${esc(p.description)}</text>`}).join("");
 await writeFile(`profile/cards/projects-${suffix}.svg`,svg("projects // featured",projectBody,dark,180));
 const contribution=Array.from({length:52},(_,i)=>{const x=28+(i%26)*46,y=65+Math.floor(i/26)*28;return `<rect class="pixel" style="animation-delay:${i*35}ms" x="${x}" y="${y}" width="34" height="18" rx="3" fill="${red}" opacity="${.2+(i%5)*.16}"/>`}).join("");
 await writeFile(`profile/cards/streak-${suffix}.svg`,svg("contributions // activity",contribution+`<text x="28" y="145" fill="{{muted}}" font-family="monospace" font-size="16">Atividade pública recente — calendário completo indisponível pela API pública.</text>`,dark,180));
 await writeFile(`profile/cards/footer-${suffix}.svg`,svg("git push origin main",`<text x="28" y="92" fill="{{fg}}" font-family="monospace" font-size="20">Profile cards refreshed: ${esc((data.fetchedAt||"sample").slice(0,10))}</text><rect x="28" y="116" width="1180" height="12" rx="6" fill="${dark?"#343238":"#EAD3CC"}"/><rect x="28" y="116" width="720" height="12" rx="6" fill="${red}"/>`,dark,160));
}
console.log("SVG cards rendered.");
