(() => {
'use strict';
function vangEenheid(e,zone,tool,offsetX,offsetY,bron){
    if (!tool.matches('.geel-blok,.schijf.geel') || !zone?.matches('.cirkel,.vak')) return zone;
    const vak=zone.closest('.vak');
    const x=e.clientX, y=e.clientY;
    const cx=x-offsetX+tool.offsetWidth/2, cy=y-offsetY+tool.offsetHeight/2;
    let beste=null, afstand=Infinity;
    for(const cirkel of vak.querySelectorAll('.doel-vak .cirkel')){
        if(cirkel.querySelector('.tool')) continue;
        const r=cirkel.getBoundingClientRect();
        const mx=r.left+r.width/2, my=r.top+r.height/2;
        const d=Math.min(Math.hypot(x-mx,y-my),Math.hypot(cx-mx,cy-my));
        if(d<=r.width*0.9 && d<afstand){ beste=cirkel; afstand=d; }
    }
    if(beste) return beste;
    if(zone.matches('.cirkel') && zone.querySelector('.tool')){
        if(bron) {
            bron.parent.appendChild(tool);
            tool.style.cssText=bron.stijl;
        }else tool.remove();
        return false;
    }
    return zone;
}
window.mabVangEenheid = vangEenheid;

// De leerling gebruikt het werkboek. Het vangen van eenheden blijft actief.
if (new URLSearchParams(location.search).get('kid') === '1' ||
    /\/hulpschema-kid\.html(?:[?#]|$)/i.test(document.referrer)) return;

const q = selector => document.querySelector(selector);
const bestaand = q('#schrijfvlak-container');
if (!bestaand) {
    const open = document.createElement('button');
    open.id = 'schrijfvlak-open';
    open.className = 'knop schrijf';
    q('#sidebar .wissel').after(open);
    q('#main').insertAdjacentHTML('beforebegin',`
      <section id="schrijfvlak-container" aria-label="Schrijfvlak">
        <div id="schrijfvlak-header">
          <button id="pen-tool"></button><button id="color-tool"></button>
          <button id="eraser-tool"></button><button id="clear-tool"></button>
          <button id="close-schrijfvlak"></button>
        </div>
        <div id="color-palette" style="display:none"></div>
        <canvas id="schrijf-canvas" aria-label="Schrijf hier je berekening"></canvas>
      </section>`);
}
const open = q('#schrijfvlak-open');
open.textContent = '✎ Schrijfvlak';
open.setAttribute('aria-controls','schrijfvlak-container');
const pen = q('#pen-tool'), gom = q('#eraser-tool'), kleur = q('#color-tool');
const palette = q('#color-palette');
for (const [id,naam,pad] of [
    ['pen-tool','Pen','M4 16L16 4L20 8L8 20L3 21Z M13 7L17 11'],
    ['color-tool','Kleur',''],
    ['eraser-tool','Gom','M3 14L14 3L21 10L10 21L3 14M8 9L15 16M10 21H21'],
    ['clear-tool','Wis alles','M3 6H21M9 6V3H15V6M5 6L7 21H17L19 6M10 10V17M14 10V17'],
    ['close-schrijfvlak','Sluiten','M5 5L19 19M5 19L19 5']
]) {
    const b=q('#'+id);
    b.title=naam;
    b.setAttribute('aria-label',naam);
    b.innerHTML=(pad?'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+pad+'"/></svg>':'<span class="inkt"></span>')+
        (naam==='Sluiten'?'':'<span>'+naam+'</span>');
}
function kiesPen(knop) {
    for(const k of [pen,gom]) {
        k.classList.toggle('actief',k===knop);
        k.setAttribute('aria-pressed',String(k===knop));
    }
}
pen.addEventListener('click',()=>kiesPen(pen));
gom.addEventListener('click',()=>kiesPen(gom));
kiesPen(pen);
let inkt='#000000';
palette.replaceChildren();
for(const [naam,hex] of Object.entries({Zwart:'#000000',Rood:'#d40000',Blauw:'#004de8',Groen:'#009944'})){
    const bol=document.createElement('button');
    bol.className='kleurbol '+naam.toLowerCase();
    bol.title=naam;
    bol.setAttribute('aria-label',naam);
    bol.dataset.kleur=hex;
    bol.style.background=hex;
    bol.addEventListener('click',()=>{
        inkt=hex;
        kleur.querySelector('.inkt').style.background=hex;
        palette.style.display='none';
    });
    palette.append(bol);
}
const sluit=q('#close-schrijfvlak');
open.setAttribute('aria-expanded','false');
open.addEventListener('click',()=>open.setAttribute('aria-expanded','true'));
sluit.addEventListener('click',()=>open.setAttribute('aria-expanded','false'));

// Bewaar de plaats van los materiaal binnen hetzelfde vak als het bord smaller wordt.
// De cirkels, gecentreerde wisselstukken en materiaal met relatieve posities volgen via CSS.
function behoudPlaats() {
    const posities = [];
    for (const stuk of document.querySelectorAll('.vak > .tool,.drop-zone > .tool')) {
        const vak = stuk.parentElement;
        if (!stuk.style.left.endsWith('px') || !vak.clientWidth) continue;
        const x = stuk.offsetLeft / Math.max(1,vak.clientWidth - stuk.offsetWidth);
        const y = stuk.offsetTop / Math.max(1,vak.clientHeight - stuk.offsetHeight);
        posities.push({stuk,vak,x,y});
    }
    requestAnimationFrame(() => {
        for (const {stuk,vak,x,y} of posities) {
            stuk.style.left = Math.max(0,Math.min(1,x)*(vak.clientWidth-stuk.offsetWidth))+'px';
            stuk.style.top = Math.max(0,Math.min(1,y)*(vak.clientHeight-stuk.offsetHeight))+'px';
        }
    });
}
for (const b of [open,sluit]) b.addEventListener('click',behoudPlaats,true);

// De bestaande smartboardversies behouden hun eigen teken- en oefenfuncties.
if (bestaand) return;
const canvas=q('#schrijf-canvas'), ctx=canvas.getContext('2d');
const lijnen=[];
let actief=null;
function teken(){
    if(!canvas.clientWidth || !canvas.clientHeight) return;
    canvas.width=canvas.clientWidth;
    canvas.height=canvas.clientHeight;
    ctx.lineWidth=3;
    ctx.lineCap=ctx.lineJoin='round';
    for (const lijn of lijnen) {
        ctx.strokeStyle=lijn.inkt;
        ctx.stroke(lijn.pad);
    }
}
new ResizeObserver(teken).observe(canvas);
open.addEventListener('click',()=>document.body.classList.add('schrijfvlak-open'));
sluit.addEventListener('click',()=>document.body.classList.remove('schrijfvlak-open'));
kleur.addEventListener('click',()=>palette.style.display=palette.style.display==='none'?'flex':'none');
q('#clear-tool').addEventListener('click',()=>{lijnen.length=0;teken()});
canvas.addEventListener('pointerdown',e=>{
    if(actief || e.button!==0) return;
    const x=e.offsetX,y=e.offsetY;
    if(gom.classList.contains('actief')){
        ctx.lineWidth=30;
        for(let i=lijnen.length-1;i>=0;i--){
            if(ctx.isPointInStroke(lijnen[i].pad,x,y)){lijnen.splice(i,1);break}
        }
        teken();
        return;
    }
    canvas.setPointerCapture(e.pointerId);
    actief={id:e.pointerId,inkt,pad:new Path2D()};
    actief.pad.moveTo(x,y);
    actief.pad.lineTo(x+.01,y);
    lijnen.push(actief);
    ctx.strokeStyle=inkt;
    ctx.stroke(actief.pad);
});
canvas.addEventListener('pointermove',e=>{
    if(actief?.id!==e.pointerId) return;
    actief.pad.lineTo(e.offsetX,e.offsetY);
    ctx.stroke(actief.pad);
});
canvas.addEventListener('lostpointercapture',e=>{
    if(actief?.id===e.pointerId) actief=null;
});
})();
