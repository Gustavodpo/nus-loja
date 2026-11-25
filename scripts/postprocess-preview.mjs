// Ajusta a prévia estática para rodar dentro de uma pasta qualquer (ex.: artefato do Claude):
// caminhos relativos, pasta _next renomeada para nx, <base> calculado em tempo de execução
// e fetch redirecionado para a pasta da prévia.
import fs from "node:fs";
import path from "node:path";
const dir = process.argv[2];
fs.renameSync(path.join(dir, "_next"), path.join(dir, "nx"));
for (const f of ["file.svg", "globe.svg", "next.svg", "vercel.svg", "window.svg", "404.html"]) fs.rmSync(path.join(dir, f), { force: true });
fs.rmSync(path.join(dir, "404"), { recursive: true, force: true });
const boot = `<script>(function(){var p=location.pathname;var B=p.slice(0,p.lastIndexOf('/')+1);window.__NUS_BASE=B;var b=document.createElement('base');b.href=B;(document.head||document.documentElement).appendChild(b);try{history.replaceState(null,'','/'+location.hash)}catch(e){}var F=window.fetch;window.fetch=function(u,o){try{var s=typeof u==='string'?u:(u instanceof URL?u.href:u.url);var x=new URL(s,location.href);if(x.origin===location.origin&&x.pathname.indexOf(B)!==0){x.pathname=B+x.pathname.slice(1);u=(typeof u==='string'||u instanceof URL)?x.href:new Request(x.href,u)}}catch(e){}return F.call(this,u,o)}})();</script>`;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(dir)) {
  const ext = path.extname(f);
  if (![".html", ".js", ".txt", ".css"].includes(ext)) continue;
  let s = fs.readFileSync(f, "utf8");
  if (ext === ".css") {
    s = s.replaceAll("url(/_next/static/media/", "url(../media/").replaceAll("url(/marca/", "url(../../../marca/");
  } else {
    s = s.replaceAll("/_next/", "nx/").replaceAll('"/produtos/', '"produtos/').replaceAll("\\\"/produtos/", "\\\"produtos/").replaceAll("/opengraph-image.png", "opengraph-image.png");
  }
  if (ext === ".js") s = s.replaceAll("\ufffd", "\\ufffd"); // o publicador recusa U+FFFD literal
  if (f === path.join(dir, "index.html")) s = s.replace("<head>", "<head>" + boot);
  fs.writeFileSync(f, s);
}
// páginas internas não são usadas como entrada; só o index.html
console.log("ok");
