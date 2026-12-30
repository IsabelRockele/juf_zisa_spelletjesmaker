const BrugPrent=(()=>{
  const namen={zisa:'Zisa',ster:'Ster',hart:'Hartje',bloem:'Bloem'};
  let keuze='zisa';
  const zin=()=> 'Kleur '+({zisa:'Zisa',ster:'de ster',hart:'het hartje',bloem:'de bloem'})[keuze]+' groen bij elke brugoefening. Reken uit.';
  function icoon(k,groen=false){
    if(k==='zisa')return '<img class="brug-zisa" src="/afbeeldingen_hoofdrekenen/zisa_lamp.png" alt="Zisa met haar lamp">';
    const vorm={
      ster:'<path d="M50 6 Q53 6 55 12 L66 34 L91 37 Q98 38 93 45 L74 63 L78 88 Q79 96 71 92 L50 81 L29 92 Q21 96 22 88 L26 63 L7 45 Q2 38 9 37 L34 34 L45 12 Q47 6 50 6Z"/>',
      hart:'<path d="M50 91 C42 83 6 59 6 33 C6 9 34 1 50 24 C66 1 94 9 94 33 C94 59 58 83 50 91Z"/>',
      bloem:'<path d="M31 26 C26 2 58 -3 63 22 C80 5 102 32 80 46 C108 56 89 87 69 73 C75 99 39 105 36 78 C16 95 -2 65 20 53 C-5 41 10 14 31 26Z"/><circle cx="50" cy="50" r="20" fill="white"/>'
    }[k];
    return '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 100 100" stroke="#1b3646" stroke-width="2.7" fill="'+(groen?'#80db99':'white')+'" stroke-linejoin="round">'+vorm+'<g stroke="none" fill="#1b3646"><ellipse cx="42" cy="47" rx="2.5" ry="3.3"/><ellipse cx="58" cy="47" rx="2.5" ry="3.3"/></g><path d="M43 55 Q50 63 57 55" stroke-linecap="round" fill="none"/></svg>';
  }
  function init(){
    const kaart=document.createElement('div');kaart.id='brug-prenten';kaart.className='config-kaart g-weg';
    kaart.innerHTML='<div class="kaart-titel">Welke prent kleuren de kinderen?</div><div class="brug-kies">'+Object.entries(namen).map(([k,v])=>'<button type="button" data-prent="'+k+'" aria-pressed="'+(k===keuze)+'">'+icoon(k)+'<span>'+v+'</span></button>').join('')+'</div>';
    kaart.insertAdjacentHTML('beforeend','<label><input id="brug-voorbeeld" type="checkbox"> Eerste oefening als voorbeeld</label>');
    document.getElementById('cg-types').closest('.config-kaart').before(kaart);
    kaart.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const inp=document.getElementById('inp-opdrachtzin'),vervang=inp.value===zin()||!inp.value.trim();
      keuze=b.dataset.prent;
      kaart.querySelectorAll('button').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));
      if(vervang)inp.value=zin();
    });
  }
  const heeft=o=>{const [a,op,b]=o.vraag.split(' ');return op==='+'?a%10+b%10>10:a%10<b%10;};
  const cache={};
  async function afbeelding(k,groen){
    const id=k==='zisa'?k:k+groen;
    if(!cache[id])cache[id]=k==='zisa'?fetch('/afbeeldingen_hoofdrekenen/zisa_lamp.png').then(r=>{if(!r.ok)throw Error('Zisa ontbreekt');return r.arrayBuffer()}).then(b=>new Uint8Array(b)):HalverenVerdubbelen.png(icoon(k,groen));
    return cache[id];
  }
  function html(blok,o,sleutel){
    const k=blok.brugPrent||'zisa',ja=sleutel&&heeft(o);
    return '<div class="brug-beeld'+(ja?' brug-ja':'')+'">'+icoon(k,ja)+'</div>';
  }
  async function pdf(blok,doc,y,{ML,CW,onder,nieuw,sleutel}){
    const k=blok.brugPrent||'zisa',leeg=await afbeelding(k,false),kleur=sleutel||blok.config.voorbeeld?await afbeelding(k,true):leeg;
    const breed=CW/4,h=48;
    doc.setFont('helvetica','bold');doc.setFontSize(12);
    const kop=doc.splitTextToSize(blok.opdrachtzin,CW-2);
    for(let i=0;i<blok.oefeningen.length;i+=4){
      const blad=y+h+(i?0:kop.length*6+5)>onder;
      if(blad)y=nieuw();
      if(!i||blad){
        doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor('#193950');
        kop.forEach(t=>{y+=6;doc.text(t,ML,y)});y+=4;
      }
      blok.oefeningen.slice(i,i+4).forEach((o,j)=>{
        const x=ML+breed*(j+.5),voorbeeld=blok.config.voorbeeld&&i+j===0,los=sleutel||voorbeeld,ja=los&&heeft(o);
        doc.setFillColor(ja?'#d7f6de':'#ffffff');doc.setDrawColor(ja?'#208547':'#9ab2c3');doc.setLineWidth(ja?.65:.3);if(voorbeeld){doc.setDrawColor('#df9e32');doc.setLineWidth(.8);}
        if(voorbeeld||document.getElementById('somkaders')?.checked!==false)doc.roundedRect(x-breed/2+1,y,breed-2,h-3,2.4,2.4,'FD');
        const zisa=k==='zisa',hoog=zisa?26:19,w=zisa?hoog*2/3:hoog;
        doc.addImage(ja?kleur:leeg,'PNG',x-w/2,y+14-hoog/2,w,hoog,'brug-'+k+(zisa?'':ja));
        if(ja){doc.setDrawColor('#087335');doc.setLineWidth(.85);doc.line(x+11,y+6,x+13,y+8);doc.line(x+13,y+8,x+17,y+3);}
        doc.setDrawColor('#31546b');doc.setLineWidth(.35);doc.setFillColor('#ffffff');
        doc.roundedRect(x+4,y+30,15,10,1.5,1.5,'FD');
        doc.setFont('helvetica','normal');doc.setTextColor('#1b3646');doc.setFontSize(12);
        doc.text(o.vraag,x+2,y+36.5,{align:'right'});
        if(los){doc.setFont('helvetica','bold');doc.setTextColor('#0066b2');doc.text(String(o.antwoord),x+11.5,y+36.5,{align:'center'});}
      });
      y+=h;
    }
    doc.setLineWidth(.25);return y+3;
  }
  document.addEventListener('DOMContentLoaded',init);
  return {html,pdf,zin,heeft,get keuze(){return keuze}};
})();
