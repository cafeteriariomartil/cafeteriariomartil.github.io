#!/usr/bin/env python3
"""Genera fotos-local/asignar.html: Adam asigna a mano cada foto a un hueco de la carta.
Solo lee data/*.json y fotos-local/; no toca la carta. Uso: .venv/bin/python scripts/asignar-html.py
Fotos nuevas: fotos-local/nuevas/ si existe; si no, los PHOTO-*.jpg sueltos en fotos-local/."""
import json
from pathlib import Path
from urllib.parse import quote

RAIZ = Path(__file__).resolve().parent.parent
FL = RAIZ / "fotos-local"
huecos = json.loads((RAIZ / "data/huecos-foto.json").read_text())["huecos"]
carta = json.loads((RAIZ / "data/carta.json").read_text())
cats = {c["id"]: c for c in carta["categorias"]}
orden = {cid: i for i, cid in enumerate(cats)}
prod_por_img = {p["img"]: p["nombre"] for c in carta["categorias"] for p in c["productos"] if p.get("img")}

H = []
for h in huecos:
    c = cats.get(h["categoria"], {})
    if h["tipo"] == "principal":
        extra = " (2.º banner)" if h["id"].endswith("-2") else (" (1.er banner)" if h["id"].endswith("-1") else "")
        label = "Banner de la categoría" + extra
    else:
        label = prod_por_img.get(h["img"], h["id"])
    H.append({"id": h["id"], "label": label, "cat": h["categoria"], "catNombre": c.get("nombre", h["categoria"]),
              "tipo": h["tipo"], "real": h.get("origen_real") if h["foto_actual"] == "real" else None})
H.sort(key=lambda x: (orden.get(x["cat"], 99), x["tipo"] != "principal"))
assert len(H) == 67, len(H)

usadas = {h["real"] for h in H if h["real"]}
dnuevas = FL / "nuevas"
if dnuevas.is_dir():
    nuevas = sorted(p for p in dnuevas.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".heic", ".webp"))
    pref = "nuevas/"
else:
    nuevas = sorted(p for p in FL.glob("PHOTO-*.jpg"))
    pref = ""
NUEVAS = [{"f": p.name, "src": quote(pref + p.name)} for p in nuevas]
PUB = [{"f": f, "src": quote(f), "hueco": next(h["id"] for h in H if h["real"] == f)} for f in sorted(usadas)]
for p in PUB:
    assert (FL / p["f"]).exists(), p["f"]

datos = json.dumps({"H": H, "NUEVAS": NUEVAS, "PUB": PUB}, ensure_ascii=False).replace("</", "<\\/")

HTML = r'''<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asignar fotos a huecos</title>
<style>
*{box-sizing:border-box}body{font:16px/1.4 system-ui,sans-serif;margin:0;background:#f4e7c8;color:#2a170a}
header{position:sticky;top:0;z-index:20;background:#3a2212;color:#fff;padding:10px 20px;box-shadow:0 2px 8px #0005}
.fila{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
button{font:inherit;font-weight:700;padding:8px 16px;border:0;border-radius:8px;background:#e6b84a;color:#2a170a;cursor:pointer}
button.sec{background:#fff3;color:#fff;font-weight:500}
#cont{font-size:22px;font-weight:800}#cont small{font-weight:400;font-size:14px;opacity:.8}
label.chk{display:flex;gap:6px;align-items:center;cursor:pointer}
#aviso{color:#ff9d8f;font-weight:700}
details{margin-top:6px}summary{cursor:pointer}
#vacios{columns:3 260px;font-size:13px;margin:6px 0 0;padding-left:18px;max-height:34vh;overflow:auto}#vacios li.p{color:#e6b84a}
main{max-width:1200px;margin:0 auto;padding:16px}
h2{margin:24px 0 4px}p.n{margin:0 0 12px;color:#6b5238;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px}
.card{background:#fff;border-radius:12px;padding:12px;border:3px solid transparent;display:flex;flex-direction:column;gap:8px}
.card.hecho{border-color:#3a8a4a}.card.dup{border-color:#d62d20;background:#fff1ef}.card.quitar,.card.nousar{border-color:#8a8a8a;background:#eee}
.card.cambio{border-color:#e6a100}
.card .ph{background:#222;border-radius:8px;display:flex;justify-content:center}
.card img{display:block;max-width:100%;max-height:560px;width:auto;height:auto;object-fit:contain;border-radius:8px}
.card small{color:#6b5238;word-break:break-all}
.sel{position:relative}.sel>button{width:100%;text-align:left;background:#f4e7c8;border:2px solid #b8893a;display:flex;justify-content:space-between;gap:8px}
.sel>button span:last-child{opacity:.6}
.warn{color:#d62d20;font-weight:800;font-size:14px}
#pop{position:fixed;z-index:50;background:#fff;border:2px solid #3a2212;border-radius:10px;box-shadow:0 8px 30px #0006;display:none;flex-direction:column;max-height:70vh;width:min(440px,94vw)}
#pop input{font:inherit;margin:8px;padding:8px;border:2px solid #b8893a;border-radius:8px}
#lista{overflow:auto;padding:0 0 6px}
#lista .g{position:sticky;top:0;background:#3a2212;color:#fff;font-size:12px;font-weight:700;text-transform:uppercase;padding:3px 10px;letter-spacing:.04em}
#lista .o{display:flex;justify-content:space-between;gap:10px;padding:6px 10px;cursor:pointer;font-size:14px}
#lista .o.act,#lista .o:hover{background:#f4e7c8}#lista .o.sel1{font-weight:800}
#lista .o em{font-style:normal;font-size:12px;color:#3a8a4a;white-space:nowrap}#lista .o em.r{color:#d62d20}
#lista .esp{font-weight:700;border-bottom:1px solid #ddd}
#prev{position:fixed;z-index:60;display:none;background:#fff;padding:6px;border-radius:8px;box-shadow:0 6px 24px #0007;border:2px solid #3a2212}
#prev img{display:block;max-width:240px;max-height:240px}#prev div{font-size:12px;max-width:240px;word-break:break-all}
#toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#3a8a4a;color:#fff;padding:10px 20px;border-radius:8px;font-weight:700;display:none;z-index:99}
textarea{width:100%;height:160px;font:12px monospace;margin-top:8px}
</style>
<header>
 <div class="fila">
  <div id="cont"></div>
  <label class="chk"><input type="checkbox" id="soloSin"> Solo sin asignar (nuevas)</label>
  <button id="copiar">Copiar resultado</button>
  <button class="sec" id="borrar">Borrar progreso</button>
  <span id="aviso"></span>
 </div>
 <details><summary id="sumVacios"></summary><ol id="vacios"></ol></details>
</header>
<main>
 <h2>Fotos nuevas <span id="nNuevas"></span></h2><p class="n">Elige hueco, “No usar” o déjala sin asignar.</p><div class="grid" id="gNuevas"></div>
 <h2>Fotos publicadas <span id="nPub"></span></h2><p class="n">Cada una con su hueco actual. Cámbialo si está mal, o “Quitar de la carta”. Borde naranja = cambiada.</p><div class="grid" id="gPub"></div>
 <details><summary>Ver el resultado (JSON)</summary><textarea id="out" readonly></textarea></details>
</main>
<div id="pop"><input id="q" placeholder="Buscar hueco… (p. ej. crep)" autocomplete="off"><div id="lista"></div></div>
<div id="prev"><img alt=""><div></div></div><div id="toast"></div>
<script>
const D=__DATOS__;
const H=D.H,NUEVAS=D.NUEVAS,PUB=D.PUB,KEY='asignar-rio-martil-v1';
const $=s=>document.querySelector(s),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const hById=Object.fromEntries(H.map(h=>[h.id,h]));
const orig={};PUB.forEach(p=>orig[p.f]=p.hueco);
const src={};NUEVAS.concat(PUB).forEach(p=>src[p.f]=p.src);
const isPub=f=>f in orig;
let dec={};try{dec=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
Object.keys(dec).forEach(f=>{if(!(f in src))delete dec[f]});
const val=f=>f in dec?dec[f]:(orig[f]||null);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(dec))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const txt=v=>v==null?'Sin asignar':v==='no-usar'?'No usar':v==='quitar'?'Quitar de la carta':(hById[v].catNombre+' · '+hById[v].label);
const short=f=>f.replace(/^PHOTO-2026-12-19-/,'').replace(/\.(jpe?g)$/i,'').slice(0,26);
function porHueco(excluir){const m={};Object.keys(src).forEach(f=>{const v=val(f);if(f!==excluir&&hById[v])(m[v]=m[v]||[]).push(f)});return m}
function card(f){return `<div class="card" data-f="${esc(f)}"><div class="ph"><img loading="lazy" src="${src[f]}" alt=""></div><small>${esc(f)}${isPub(f)?' · publicada en: <b>'+esc(txt(orig[f]))+'</b>':''}</small><div class="sel"><button type="button"><span></span><span>▾</span></button></div><div class="warn"></div></div>`}
$('#gNuevas').innerHTML=NUEVAS.map(p=>card(p.f)).join('');$('#gPub').innerHTML=PUB.map(p=>card(p.f)).join('');
$('#nNuevas').textContent='('+NUEVAS.length+')';$('#nPub').textContent='('+PUB.length+')';
function refresh(){
  const m=porHueco(),dupIds=new Set(Object.keys(m).filter(k=>m[k].length>1));
  const ok=H.filter(h=>m[h.id]);
  $('#cont').innerHTML=ok.length+'/'+H.length+' <small>huecos con foto real</small>';
  const vac=H.filter(h=>!m[h.id]);
  $('#sumVacios').textContent='Huecos vacíos ('+vac.length+')';
  $('#vacios').innerHTML=vac.map(h=>`<li class="${h.tipo==='principal'?'p':''}">${esc(h.catNombre)} · ${esc(h.label)}</li>`).join('');
  const solo=$('#soloSin').checked;
  document.querySelectorAll('.card').forEach(c=>{
    const f=c.dataset.f,v=val(f);
    c.querySelector('.sel>button span').textContent=txt(v);
    const dup=hById[v]&&dupIds.has(v);
    c.className='card'+(dup?' dup':v==='quitar'?' quitar':v==='no-usar'?' nousar':(isPub(f)&&v!==orig[f])?' cambio':hById[v]?' hecho':'');
    c.querySelector('.warn').textContent=dup?'⚠ Mismo hueco que: '+m[v].filter(x=>x!==f).map(short).join(', '):'';
    c.style.display=(solo&&!isPub(f)&&v!=null)||(solo&&isPub(f))?'none':'';
  });
  $('#aviso').textContent=dupIds.size?'⚠ '+dupIds.size+' hueco(s) con 2 fotos':'';
  $('#out').value=JSON.stringify(resultado(),null,1);
}
function resultado(){const r={};Object.keys(src).forEach(f=>{const v=val(f);if(isPub(f)?v!==orig[f]:v!=null)r[f]=v});return r}
// desplegable con buscador
let cur=null,items=[],idx=0;
const pop=$('#pop'),q=$('#q'),lista=$('#lista'),prev=$('#prev');
function abrir(btn){cur=btn.closest('.card').dataset.f;const r=btn.getBoundingClientRect();
  pop.style.display='flex';pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+'px';
  const abajo=innerHeight-r.bottom;pop.style.top=(abajo>360?r.bottom+4:Math.max(8,r.top-pop.offsetHeight-4))+'px';
  q.value='';pintar();q.focus()}
function cerrar(){pop.style.display='none';prev.style.display='none';cur=null}
function pintar(){
  const t=norm(q.value.trim()),m=porHueco(cur),v=val(cur);items=[];let html='';
  const esp=[];if(!isPub(cur))esp.push(['__sin','Sin asignar']);esp.push(isPub(cur)?['quitar','Quitar de la carta']:['no-usar','No usar']);
  if(isPub(cur))esp.unshift(['__orig','Volver al hueco original']);
  esp.forEach(([k,l])=>{if(t&&!norm(l).includes(t))return;items.push({k,l});html+=`<div class="o esp" data-i="${items.length-1}"><span>${l}</span></div>`});
  let g=null;H.forEach(h=>{if(t&&!norm(h.label+' '+h.catNombre+' '+h.cat).includes(t))return;
    if(g!==h.cat){g=h.cat;html+=`<div class="g">${esc(h.catNombre)}</div>`}
    items.push({k:h.id,l:h.label});const a=m[h.id]||[];
    const b=a.length?`<em class="${a.length>1?'r':''}">● ${a.length>1?'varias':(isPub(a[0])?'real':'nueva')}</em>`:'';
    html+=`<div class="o${v===h.id?' sel1':''}" data-i="${items.length-1}"><span>${esc(h.label)}</span>${b}</div>`});
  lista.innerHTML=html||'<div class="o">Sin resultados</div>';idx=0;marcar()}
function marcar(){lista.querySelectorAll('.o').forEach(o=>o.classList.toggle('act',+o.dataset.i===idx));
  const a=lista.querySelector('.o.act');if(a)a.scrollIntoView({block:'nearest'});mostrarPrev()}
function mostrarPrev(){const it=items[idx],a=it&&hById[it.k]?porHueco(cur)[it.k]:null;
  if(!a||!a.length){prev.style.display='none';return}
  const o=lista.querySelector('.o.act').getBoundingClientRect(),p=pop.getBoundingClientRect();
  prev.querySelector('img').src=src[a[0]];prev.querySelector('div').textContent=a.map(x=>(isPub(x)?'Publicada: ':'Nueva: ')+x).join(' · ');
  prev.style.display='block';const w=prev.offsetWidth;
  prev.style.left=(p.left-w-10>0?p.left-w-10:p.right+10)+'px';prev.style.top=Math.max(8,Math.min(o.top,innerHeight-prev.offsetHeight-8))+'px'}
function elegir(i){const it=items[i];if(!it)return;const f=cur;
  if(it.k==='__sin'||it.k==='__orig'||(isPub(f)&&it.k===orig[f]))delete dec[f];else dec[f]=it.k;
  save();cerrar();refresh()}
document.addEventListener('click',e=>{const b=e.target.closest('.sel>button');if(b){e.stopPropagation();cur&&pop.style.display==='flex'&&cur===b.closest('.card').dataset.f?cerrar():abrir(b);return}
  const o=e.target.closest('#lista .o[data-i]');if(o){elegir(+o.dataset.i);return}
  if(!e.target.closest('#pop'))cerrar()});
lista.addEventListener('mouseover',e=>{const o=e.target.closest('.o[data-i]');if(o){idx=+o.dataset.i;lista.querySelectorAll('.o').forEach(x=>x.classList.toggle('act',x===o));mostrarPrev()}});
q.addEventListener('input',pintar);
q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){idx=Math.min(items.length-1,idx+1);marcar();e.preventDefault()}
  else if(e.key==='ArrowUp'){idx=Math.max(0,idx-1);marcar();e.preventDefault()}
  else if(e.key==='Enter'){elegir(idx);e.preventDefault()}else if(e.key==='Escape')cerrar()});
addEventListener('scroll',()=>{if(pop.style.display==='flex')cerrar()},{passive:true});
$('#soloSin').onchange=refresh;
function toast(t,bad){const e=$('#toast');e.textContent=t;e.style.background=bad?'#d62d20':'#3a8a4a';e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
$('#copiar').onclick=async()=>{const s=JSON.stringify(resultado(),null,1),sin=NUEVAS.filter(p=>val(p.f)==null).length,d=document.querySelectorAll('.card.dup').length;
  let okc=false;try{await navigator.clipboard.writeText(s);okc=true}catch(e){const t=$('#out');t.value=s;t.select();try{okc=document.execCommand('copy')}catch(_){}}
  const n=Object.keys(resultado()).length;
  toast((okc?'Copiado: ':'No se pudo copiar (está en “Ver el resultado”): ')+n+' decisiones'+(sin?' · '+sin+' nuevas sin asignar':'')+(d?' · ⚠ hay huecos repetidos':''),!okc||d)};
$('#borrar').onclick=()=>{if(confirm('¿Borrar todo lo asignado y volver al estado de la carta?')){dec={};save();refresh()}};
refresh();
</script></html>'''
(FL / "asignar.html").write_text(HTML.replace("__DATOS__", datos))
print(len(NUEVAS), "nuevas;", len(PUB), "publicadas;", len(H), "huecos → fotos-local/asignar.html")
