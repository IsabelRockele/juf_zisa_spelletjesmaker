/* Dezelfde SVG-opmaak voor preview, werkblad en oplossingssleutel. */
window.HalverenVerdubbelen=(()=>{
  const soorten={tekenen:'Verdubbel. Teken erbij en vul aan.',schema:'Vul de splitsvakjes en de zinnen aan.',zinnen:'Gebruik de som. Vul de zinnen aan.',kort:'Halveer of verdubbel. Vul in.'};
  const namen={tekenen:'Tekenen en rekenen',schema:'Splitsvakjes en zinnen',zinnen:'Van som naar helft en dubbel',kort:'Korte vraagjes'};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  function pool(type,bereik=20){
    if(bereik===100&&type!=='tekenen'){
      const aantal=type==='kort'?6:type==='schema'?2:1;
      return shuffle(Array.from({length:40*aantal},(_,i)=>({n:11+i%40,variant:Math.floor(i/40),sleutel:type+'-100-'+i})));
    }
    return shuffle(Array.from({length:type==='kort'?60:type==='schema'?20:10},(_,i)=>({n:i%10+1,variant:Math.floor(i/10),sleutel:`${type}-${i}`})));}
  function append(blok){const used=new Set(blok.oefeningen.map(o=>o.sleutel));const next=pool(blok.config.type,blok.niveau).find(o=>!used.has(o.sleutel));if(!next)return false;blok.oefeningen.push(next);return true;}
  function maten(type){return type==='kort'?[280,54]:[360,{tekenen:434,schema:334,zinnen:216,kort:88}[type]];}
  function layout(type,o,solution=false,kader=true){
    const [w,h]=maten(type),n=o.n,total=2*n,fields=[];
    let body=!kader?"":`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="10" fill="white" stroke="#aac2d4"/>`;
    if(type==='kort')body='';
    const text=(x,y,t,size=16,color='#243746')=>{body+=`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="${color}">${esc(t)}</text>`;};
    const field=(key,x,y,width,answer)=>{
      fields.push({key,x,y,width,height:34,answer:String(answer)});
      body+=`<rect x="${x}" y="${y}" width="${width}" height="34" rx="4" fill="white" stroke="#557184" stroke-width="1.5"/>`;
      const value=solution?answer:(o.answers?.[key]||'');
      if(value!=='')body+='<text x="'+(x+width/2)+'" y="'+(y+23)+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" fill="'+(solution?'#187342':'#243746')+'">'+esc(value)+'</text>';
    };
    const symbol=(i,y,color)=>{const x=32+(i%5)*57,cy=y+Math.floor(i/5)*33;
      if(n%3===0)body+=`<path d="M${x-9} ${cy-9} L${x+9} ${cy+9} M${x+9} ${cy-9} L${x-9} ${cy+9}" stroke="${color}" stroke-width="3"/>`;
      else if(n%3===1)body+=`<path d="M${x} ${cy-12} L${x+12} ${cy+10} L${x-12} ${cy+10} Z" fill="${color}"/>`;
      else body+=`<circle cx="${x}" cy="${cy}" r="11" fill="${color}"/>`;
    };
    if(type==='kort'){
      const phrases=[`De helft van ${total} is`,`Het dubbel van ${n} is`,`Als ik ${total} halveer, heb ik`,`Ik verdubbel ${n} en heb nu`,`Als ik ${n} verdubbel, heb ik`,`Ik halveer ${total} en heb nu`];
      const vraag=phrases[o.variant];
      const breed=Math.min(192,vraag.length*8.3);
      text(6,33,vraag,Math.min(17,365/vraag.length));field('kort',14+breed,9,62,[n,total,n,total,total,n][o.variant]);
    }else{
      let y;
      if(type==='tekenen'){
        for(let i=0;i<n;i++)symbol(i,30,'#397d92');
        text(16,105,'Teken er nog evenveel bij.',14);
        body+='<rect x="14" y="116" width="332" height="112" fill="white" stroke="#d4e1eb" stroke-dasharray="3 3"/>';
        if(solution)for(let i=0;i<n;i++)symbol(i,145,'#187342');
        else for(const d of o.ink||[])body+=`<path d="${esc(d)}" fill="none" stroke="#28789c" stroke-width="2" stroke-linecap="round"/>`;
        y=244;
        text(78,y+23,`${n} + ${n} =`);field('som',192,y,72,total);
      }else if(type==='schema'){
        body+='<rect x="90" y="14" width="180" height="88" fill="white" stroke="#617f94"/><path d="M90 58 H270 M180 58 V102" fill="none" stroke="#617f94"/>';
        if(o.variant===0){text(180-5*String(total).length,43,total,18);field('links',101,63,68,n);field('rechts',191,63,68,n);}
        else{field('geheel',146,19,68,total);text(135-5*String(n).length,87,n,18);text(225-5*String(n).length,87,n,18);}
        y=119;field('som',76,y,208,`${n} + ${n} = ${total}`);
      }else{y=14;text(40,y+26,`${n} + ${n} = ${total}`,20);}
      y+=47;text(30,y+23,`Het dubbel van ${n} is`);field('dubbel',218,y,72,total);
      y+=47;text(30,y+23,`De helft van ${total} is`);field('helft',218,y,72,n);
      y+=47;text(30,y+23,`Want ${total} =`);field('want',134,y,156,`${n} + ${n}`);
    }
    return {svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`,fields};
  }
  function uitleg(){const hulp=window.ZisaOpdracht?.palette();return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="178" viewBox="0 0 720 178"><rect x="1" y="1" width="718" height="176" rx="10" fill="${hulp?.fill||'#f0f7fb'}" stroke="${hulp?.stroke||'#aac2d4'}"${hulp?.dotted?' stroke-width="2" stroke-dasharray="0.1 4" stroke-linecap="round"':''}/><g font-family="Arial,sans-serif" fill="#243746"><text x="18" y="26" font-size="18" font-weight="bold">Halveren en verdubbelen</text><g fill="white" stroke="#617f94"><rect x="22" y="43" width="160" height="54"/><path d="M22 70 H182 M102 70 V97"/><rect x="22" y="112" width="160" height="54"/><path d="M22 139 H182 M102 139 V166"/></g><g font-size="16" text-anchor="middle"><text x="102" y="63">20</text><text x="62" y="89">10</text><text x="142" y="89">10</text><text x="102" y="132">8</text><text x="62" y="158">4</text><text x="142" y="158">4</text></g><g font-size="16"><text x="205" y="61">Halveren: verdeel in twee gelijke delen.</text><text x="205" y="85">De helft van 20 is 10. 10 is de helft van 20.</text><text x="205" y="130">Verdubbelen: neem hetzelfde aantal twee keer.</text><text x="205" y="155">Het dubbel van 4 is 8. 8 is het dubbel van 4.</text></g></g></svg>`;}
  async function png(source){return new Promise((resolve,reject)=>{const image=new Image();const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));image.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=image.width*3;canvas.height=image.height*3;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/png'));}catch(e){reject(e);}finally{URL.revokeObjectURL(url);}};image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Oefenfiguur kon niet worden geladen.'));};image.src=url;});}
  function render(blok,solutions){
    const div=document.createElement('div');div.className='preview-blok hv-blok';div.dataset.id=blok.id;
    div.innerHTML=`<div class="preview-blok-header"><span class="blok-type-badge">Halveren en verdubbelen</span><span class="blok-niveau">Tot ${blok.niveau}</span><div class="spacer"></div><button class="btn-blok-actie verwijder" onclick="App.verwijderBlok('${blok.id}')">✕</button></div><div class="preview-blok-body"><div class="opdrachtzin-wrapper" id="zin-wrapper-${blok.id}"><span class="opdrachtzin-tekst" id="zin-tekst-${blok.id}">${esc(blok.opdrachtzin)}</span><button class="btn-bewerk-zin" onclick="App.bewerkZin('${blok.id}')">✏️</button></div>${blok.config.uitleg?`<div class="hv-uitleg">${uitleg()}</div>`:''}<div class="hv-grid"></div></div><div class="preview-blok-footer"><span class="footer-info">${blok.oefeningen.length} oefeningen</span><button class="btn-add-oef" onclick="App.voegOefeningToe('${blok.id}')">+ Oefening</button></div>`;
    const grid=div.querySelector('.hv-grid');grid.classList.add('bk-grid');
    grid.style.setProperty('--kol',2);
    if(blok.config.type==='kort')grid.classList.add('hv-kort');
    blok.oefeningen.forEach((o,i)=>{
      const solved=solutions||(blok.config.voorbeeld&&i===0),card=document.createElement('div');card.className='hv-card'+(blok.config.voorbeeld&&i===0?' sommodel':'');
      const spec=layout(blok.config.type,o,solved),[w,h]=maten(blok.config.type);card.innerHTML=spec.svg;
      if(!solved)spec.fields.forEach(f=>{const input=document.createElement('input');input.type='text';input.className='hv-answer';input.value=o.answers?.[f.key]||'';input.setAttribute('aria-label',f.key);input.style.cssText=`left:${100*f.x/w}%;top:${100*f.y/h}%;width:${100*f.width/w}%;height:${100*f.height/h}%`;input.oninput=()=>{o.answers=o.answers||{};o.answers[f.key]=input.value;};card.append(input);});
      const del=document.createElement('button');del.className='btn-del-oef';del.textContent='✕';del.onclick=()=>App.verwijderOefening(blok.id,i);card.append(del);
      if(blok.config.type==='tekenen'&&!solved){
        const svg=card.querySelector('svg');let path=null;
        const point=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());};
        svg.onpointerdown=e=>{const p=point(e);if(p.y<116||p.y>228||p.x<14||p.x>346)return;e.preventDefault();svg.setPointerCapture(e.pointerId);path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',`M${p.x} ${p.y}`);path.setAttribute('fill','none');path.setAttribute('stroke','#28789c');path.setAttribute('stroke-width','2');svg.append(path);};
        svg.onpointermove=e=>{if(!path)return;const p=point(e);path.setAttribute('d',path.getAttribute('d')+` L${Math.max(14,Math.min(346,p.x))} ${Math.max(116,Math.min(228,p.y))}`);};
        const finish=()=>{if(path){(o.ink||=([])).push(path.getAttribute('d'));path=null;}};svg.onpointerup=finish;svg.onpointercancel=finish;
        const undo=document.createElement('button');undo.className='hv-undo';undo.textContent='Wis tekening';undo.onclick=()=>{o.ink=[];const replacement=render(blok,solutions);div.replaceWith(replacement);};card.append(undo);
      }
      div.querySelector('.hv-grid').append(card);
    });return div;
  }
  function init(){
    const tab=document.createElement('div');tab.className='sidebar-tab tab-halveren';tab.innerHTML='½ Halveren en<br>verdubbelen';tab.onclick=()=>App.toonBewerking('halveren-verdubbelen',tab);document.querySelector('.tab-splits').after(tab);
    const panel=document.createElement('div');panel.id='tab-halveren';panel.className='sidebar-content';panel.style.display='none';
    panel.innerHTML=`<div class="sectie-titel">Halveren en verdubbelen</div><div class="config-kaart"><label>Bereik<select id="hv-bereik"><option value="20">Tot 20</option><option value="100">Tot 100</option></select></label><p class="g-tip" id="hv-info">Halveer tot 20. Verdubbel tot 10.</p></div><div class="config-kaart"><label><input id="hv-uitleg" type="checkbox"> Uitlegkader toevoegen</label><br><label><input id="hv-voorbeeld" type="checkbox"> Eerste oefening uitwerken</label></div><div class="config-kaart">${Object.keys(soorten).map((type,i)=>`<div class="hv-keuze"><label><input name="hv-type" type="checkbox" value="${type}" ${i===0?'checked':''}> ${namen[type]}</label><label>Aantal <input id="hv-count-${type}" type="number" min="1" max="${type==='kort'?20:type==='schema'?20:10}" value="4"></label></div>`).join('')}</div><button id="hv-add" class="btn-toevoegen">➕ Voeg gekozen oefeningen toe</button>`;
    document.getElementById('tab-rekentaal').after(panel);
    const bereik=panel.querySelector('#hv-bereik');
    const teken=panel.querySelector('[name="hv-type"][value="tekenen"]');
    bereik.onchange=()=>{
      const groot=bereik.value==='100';
      panel.querySelector('#hv-info').textContent=groot?'Halveer tot 100. Verdubbel tot 50. Tekenen kan tot 20.':'Halveer tot 20. Verdubbel tot 10.';
      teken.closest('.hv-keuze').classList.toggle('g-weg',groot);
      if(groot)teken.checked=false;
      if(!panel.querySelector('[name="hv-type"]:checked'))panel.querySelector('[name="hv-type"][value="schema"]').checked=true;
    };
    panel.querySelector('#hv-add').onclick=()=>{
      const selected=[...panel.querySelectorAll('[name="hv-type"]:checked')];if(!selected.length){App.toonToast('Kies minstens één oefensoort.');return;}
      selected.forEach(input=>{const type=input.value,field=document.getElementById(`hv-count-${type}`),count=Math.max(1,Math.min(Number(field.max),Math.floor(Number(field.value)||1)));field.value=count;
        App.voegHalverenBlokToe({id:`hv-${Date.now()}-${type}`,bewerking:'halveren-verdubbelen',niveau:Number(bereik.value),opdrachtzin:soorten[type],hulpmiddelen:[],config:{type,uitleg:document.getElementById('hv-uitleg').checked,voorbeeld:document.getElementById('hv-voorbeeld').checked},oefeningen:pool(type,Number(bereik.value)).slice(0,count)});
      });
    };
  }
  document.addEventListener('DOMContentLoaded',init);
  return {append,render,layout,maten,uitleg,png,pool};
})();
