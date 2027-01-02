// Meet op A4 voor de paginaverdeling, onafhankelijk van de voorbeeldzoom.
const MixTekst=(()=>{
  // De A4-preview is 794 CSS-pixels breed. De pdf gebruikt dezelfde maat.
  const rekenStijl=new CSSStyleSheet();
  rekenStijl.replaceSync(`
    .oef-tekst,.antwoord-vak,.eerst10-onderstreep,.eerst10-schrijflijn,
    .oefening-item [data-antwoord],.oefening-item .schrijflijn,.splits-vak,.splits-vak-groot,
    .sh-dak-getal,.sh-vakje,.sh-kamer-getal,.rr-rooster :is(td,th,span),
    .rt-oef-zin,.rt-oef-lijn,.mix-getal {font-size:14pt!important}
    .oefeningen-grid:has(.oef-tekst,.antwoord-vak){row-gap:5mm!important}
    .oefening-item .antwoord-vak{min-height:9mm!important}
    .antwoord-vak,.sh-vakje,.splits-vak,.splits-vak-groot {min-height:25px;line-height:1.15!important}
    .oef-tekst {white-space:nowrap}
    .rr-rooster td span {min-width:2ch;min-height:24px;line-height:1.15}
    .komma-rooster-oef th {padding-inline:1px!important}
    .komma-oef .komma-schijf {min-width:2.35em;min-height:2.35em}
    .komma-schijf.weg::after {top:50%!important}
    .komma-aftrek-brug-schema .komma-brug-stappen {margin-left:0!important;padding-top:8px;gap:12px}
    .komma-compenseren .komma-comp-werk {grid-template-columns:minmax(0,1fr);gap:10px}
    .percentage-stappen .percentage-pijl {display:none}
    .percentage-stappen .percentage-stapregels {margin-left:0}
    .percentage-stappen .percentage-stapregels span:not(:empty)::after {content:none}
    .percentage-stappen .percentage-stapregels span {white-space:normal;overflow-wrap:anywhere}
    .mg-taarten svg {width:46px!important;height:46px!important;flex:none}
    .komma-nulregel .komma-antwoord{flex:none!important;min-width:9ch!important}
    .komma-antwoord,.breuk-antwoord {min-width:3ch!important;width:auto!important}
    .hv-card {max-width:348px;width:100%;margin-inline:auto}
  `);
  function rekenTekst(root){
    if(root.adoptedStyleSheets.includes(rekenStijl))return;
    root.adoptedStyleSheets.push(rekenStijl);
    // Ook samengestelde sommen met losse termen en tekens.
    for(const node of root.querySelectorAll('.preview-blok-body *:not(svg,svg *,button,button *)')){
      if([...node.childNodes].some(c=>c.nodeType===3&&/[0-9=+×÷−]/.test(c.textContent))){
        node.classList.add('mix-getal');
      }
    }
  }
  function rekenTekeningen(root){
    // SVG-tekst schaalt mee met zowel de kolombreedte als interne groepen.
    // Meet na de kolomkeuze, terwijl de pagina nog op 100% staat.
    for(const svg of root.querySelectorAll('.tot100-oefening > svg,.tot20-oefening > svg,.hv-card svg,.hv-uitleg svg')){
      // Reserveer plaats voor twee tweecijferige termen vóór het gelijkteken.
      // Houd de lijnen, tussenuitkomsten en het splitsbeen bij elkaar.
      if(!svg.hasAttribute('data-mix-lijnen') && svg.querySelector('text[x="88"][y="35"]')){
        svg.setAttribute('data-mix-lijnen','');
        for(const node of svg.querySelectorAll('text[x="88"],text[x="110"],text[y="132"]')){
          node.setAttribute('x',Number(node.getAttribute('x'))+20);
        }
        for(const line of svg.querySelectorAll('line')){
          if(line.getAttribute('x1')==='108')line.setAttribute('x1','128');
          else if(line.getAttribute('y1')==='94' && line.getAttribute('y2')==='110'){
            for(const x of ['x1','x2'])line.setAttribute(x,Number(line.getAttribute(x))+20);
          }
        }
      }
      const maten=[...svg.querySelectorAll('text')].map(t=>[t,t.getScreenCTM()?.a]);
      for(const [t,schaal] of maten){
        if(!(schaal>0)||!/[0-9=+×÷−]/.test(t.textContent))continue;
        const px=14*96/72/schaal;
        t.setAttribute('font-size',px.toFixed(3));
      }
    }
  }
  // Meet op het A4-blad (96 CSS-pixels per inch), vóór de voorbeeldzoom.
  const minimumPx=14*96/72;
  function lettermaat(container,tekeningen=false){
    const changes=[];
    const elements=tekeningen?container.querySelectorAll('svg text,svg tspan'):
      [container,...container.querySelectorAll('*:not(svg,svg *)')];
    if(tekeningen){
      // Een eerdere kolomindeling mag de volgende meting niet beïnvloeden.
      for(const node of elements){
        if(!node.mixOriginalFont)node.mixOriginalFont=[node.style.fontSize,node.style.getPropertyPriority('font-size')];
        else node.style.setProperty('font-size',...node.mixOriginalFont);
      }
    }
    for(const node of elements){
      if(!node.matches || node.closest('style,script,button,.tools'))continue;
      // Behoud de verhouding tussen rangletters, onthoudvak en cijfers.
      if(tekeningen&&node.closest('.ck-kaart'))continue;
      if(node.closest('.no-print')&&!node.matches('.mini'))continue;
      if(!node.matches('input,textarea')&&
        ![...node.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
      const css=getComputedStyle(node);
      const m=node.getScreenCTM?.();
      const scale=m?Math.hypot(m.a,m.b):(node.currentCSSZoom||1);
      const px=minimumPx/scale;
      if(scale>0 && parseFloat(css.fontSize)<px-.001){
        changes.push([node,px,parseFloat(css.lineHeight)]);
      }
    }
    for(const [node,px,line] of changes){
      node.style.setProperty('font-size',px+'px','important');
      if(!tekeningen&&line<px*1.1)node.style.setProperty('line-height','1.15','important');
    }
  }
  const teken=(ctx,draw)=>{
    const canvas=ctx.canvas, fill=ctx.fillText, matrix=ctx.getTransform();
    let lastWidth=0;
    canvas.mixTeken=()=>{
      const width=canvas.getBoundingClientRect().width;
      if(!width||Math.abs(width-lastWidth)<.01)return;
      lastWidth=width;
      ctx.save();
      ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(matrix);
      ctx.fillText=function(text,x,y,max){
        const m=this.getTransform();
        const min=minimumPx*canvas.width/width/Math.hypot(m.a,m.b);
        const font=this.font;
        this.font=font.replace(/([0-9.]+)px/,(_,v)=>Math.max(min,+v)+'px');
        if(canvas.closest('.mix-clock-cards')&&this.fillStyle==='#448866'){
          const middle=canvas.height/6,dy=y-middle,dx=x-110;
          // Minuten op een eigen binnenring. Houd de wijzerplaat vrij.
          const distance=Math.hypot(dx,dy);
          const target=distance<52?45:distance<80?(distance<63?67:70):distance;
          if(distance){x=110+dx*target/distance;y=middle+dy*target/distance}
        }
        fill.call(this,text,x,y,...(max?[max]:[]));
        this.font=font;
      };
      try{draw()}finally{delete ctx.fillText;ctx.restore()}
    };
    draw();
  };
  function pasAan(root){
    lettermaat(root);
    lettermaat(root,true);
    for(const canvas of root.querySelectorAll('canvas'))canvas.mixTeken?.();
  }
  function sommen(root){
    rekenTekst(root);
    rekenTekeningen(root);
    pasAan(root);
  }
  // Alleen voor een ondeelbare illustratie die zelfs op een leeg blad te hoog is.
  // Hermeet ook de getekende tekst nadat de illustratie kleiner is gezet.
  function illustratie(node,block){
    for(let i=0;i<4;i++){
      const extra=block.offsetTop+block.offsetHeight-1054;
      if(extra<=0)return;
      const height=node.getBoundingClientRect().height;
      if(height<=extra)return;
      node.style.zoom=(parseFloat(node.style.zoom)||1)*(height-extra)/height;
      pasAan(node);
    }
  }
  return {pasAan,sommen,teken,illustratie};
})();
