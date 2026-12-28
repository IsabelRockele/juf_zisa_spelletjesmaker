const Werkvormen=(()=>{
  const forms={
    11:{zoeken:'Zoek de paren',verbinden:'Verbind de helften',invullen:'Vul de helft in',knippen:'Knip en plak'},
    12:Rekenspellen.titles,
    13:RekenKleur.modes
  };
  function hearts(c){
    const page=WerkBron.createWorksheetPage(c.mode,c.total),body=page.querySelector('.werkblad-inhoud');
    const markDigits=span=>span.dataset.digits=span.textContent.length;
    body.querySelectorAll('.werkblad-hart span').forEach(markDigits);
    const sheet=body.outerHTML,colors=['#ffc1cd','#aee7bd','#fff195','#c6d9ff','#ebc6ff','#ffd5a1'];
    if(c.mode==='invullen'){
      body.querySelectorAll('.invul-opgave').forEach(card=>{
        const spans=[...card.querySelectorAll('span')],missing=spans.find(s=>!s.textContent);
        const answer=c.total-Number(spans.find(s=>s.textContent).textContent);
        missing.textContent=answer;markDigits(missing);missing.style.color='#087553';
        const eq=card.querySelector('.invul-som');eq.textContent=eq.textContent.replace('____',answer);
      });
    }else{
      if(c.mode==='verbinden'){
        const [left,right]=[...body.children].map(col=>[...col.querySelectorAll('span')].map(s=>Number(s.textContent)));
        const lines=left.map((n,j)=>'<line x1="0" x2="100" y1="'+(j*2+1)+'" y2="'+(right.indexOf(c.total-n)*2+1)+'" stroke="#087553" stroke-width="2" vector-effect="non-scaling-stroke"/>');
        body.insertAdjacentHTML('beforeend','<svg class="hartLijnen" viewBox="0 0 100 12" preserveAspectRatio="none">'+lines.join('')+'</svg>');
      }
      body.querySelectorAll('.werkblad-hart span').forEach(span=>{
        const n=Number(span.textContent);
        span.style.background=colors[Math.min(n,c.total-n)*10/c.total];
      });
    }
    const wrap=s=>'<div class="hartMix werkblad-'+c.mode+'">'+s+'</div>';
    return {task:page.querySelector('.opdracht').textContent,sheet:wrap(sheet),solution:wrap(body.outerHTML)};
  }
  function create(type,cfg){
    if(type===12)return Rekenspellen.create(cfg);
    if(type===13)return RekenKleur.create(cfg);
    const result=hearts(cfg);
    return {...result,cfg};
  }
  function heartOptions(b,i,form,initial){
    const choices=$('werkKeuze');
    choices.innerHTML=`<fieldset class="hartKeuze"><legend>Doelgetal</legend>
      <label><input type="radio" name="total" value="10">Samen 10</label>
      <label><input type="radio" name="total" value="100">Samen 100 (enkel tientallen)</label></fieldset>
      <fieldset class="hartKeuze"><legend>Kies één of meer oefenvormen</legend>
      ${Object.entries(forms[11]).map(([key,title])=>`<label><input type="checkbox" name="mode" value="${key}">${title}</label>`).join('')}
      </fieldset>`;
    form.elements.total.value=String(initial.total||10);
    choices.querySelector('[value="'+(initial.mode||'zoeken')+'"]').checked=true;
    choices.onchange=()=>$('error').textContent='';
    form.parentElement.scrollTop=0;
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form),total=Number(data.get('total')),modes=data.getAll('mode');
      if(!modes.length){
        $('error').textContent='Kies minstens één oefenvorm.';
        return;
      }
      // Houd de bewerkte oefening op haar plaats als er vormen bijkomen.
      if(modes.includes(initial.mode))modes.unshift(...modes.splice(modes.indexOf(initial.mode),1));
      const [first,...extra]=modes.map((mode,n)=>{
        const source=i>=0&&initial.total===total&&initial.mode===mode?b.source:create(11,{mode,total});
        return {...b,source,task:$('task').value.trim()||source.task,newPage:n>0||$('break').checked};
      });
      bewaarFormulier(first,i,extra);
      i=-1;
    };
  }
  function open(b,i,refresh){
    const t=b.type,initial=b.source?.cfg||{},form=$('settings');
    if(refresh){
      try{
        const source=create(t,initial);
        change(()=>state.blocks[i]={...b,task:b.task===b.source.task?source.task:b.task,source},i);
      }catch(err){Bundel.notice(err.message)}
      return;
    }
    $('library').hidden=true;document.querySelector('.intro').hidden=true;form.hidden=false;
    form.innerHTML=`<button id="back" type="button">${icon('back')} Alle onderdelen</button>
      <h2>${topics[t][0]}</h2><div id="werkKeuze"></div><div id="werkDetail"></div>
      <label>Eigen opdrachtzin (optioneel)<input id="task" maxlength="105" placeholder="Automatisch bij de oefening"></label>
      <label><input id="break" type="checkbox" style="display:inline;width:auto"> Begin op een nieuwe pagina</label>
      <div class="apply"><small id="error" role="alert"></small><button class="primary">${icon(i<0?'plus':'check')}${i<0?'Voeg toe aan werkblad':'Wijzigingen toepassen'}</button></div>`;
    $('back').onclick=library;$('break').checked=!!b.newPage;
    if(b.source&&b.task!==b.source.task)$('task').value=b.task;
    if(t===11)return heartOptions(b,i,form,initial);
    const details=$('werkDetail');
    function choice(key,label,options,def){
      const wrap=document.createElement('label'),select=document.createElement('select');
      wrap.textContent=label;select.name=key;
      for(const [v,name] of Object.entries(options))select.add(new Option(name,v));
      const value=initial[key]??def;
      if(Object.hasOwn(options,value))select.value=value;
      wrap.append(select);(key==='mode'?$('werkKeuze'):details).append(wrap);return select;
    }
    const mode=choice('mode','Oefenvorm',forms[t]);
    if(t===12)return Rekenspellen.options(b,i,form,mode);
    return RekenKleur.options(b,i,form,mode);
  }
  function place(b,i,page){
    const plus=document.createElement('button');plus.className='extraOef';plus.textContent='+ Oefening';
    plus.onclick=e=>{
      e.stopPropagation();
      try{
        const source=b.type===12?Rekenspellen.extra(b.source.cfg):create(b.type,b.source.cfg);
        const next={...b,source,newPage:false,task:b.task===b.source.task?source.task:b.task};
        change(()=>state.blocks.splice(i+1,0,next),i+1);
      }catch(err){Bundel.notice(err.message)}
    };
    if(b.type===12)return Rekenspellen.place(b,i,page,plus);
    if(b.type===13)return RekenKleur.place(b,i,page,plus);
    const block=makeBlock(b,i),host=block.querySelector('.native');
    host.classList.add('werkMix','vorm-'+b.source.cfg.mode);
    host.innerHTML=(answers?b.source.solution:b.source.sheet).replaceAll('MIXID','werk'+i);
    block.querySelector('h3').append(plus);page.append(block);
      MixTekst.pasAan(block);
    if(b.type===11){
      block.classList.add('hartBlok');
      const fit=()=>{
        const body=host.querySelector('.werkblad-inhoud');
        body.style.height='0px';
        body.style.height=Math.max(page.querySelector('.block')===block?600:760,Math.min(865,1056-block.offsetTop-block.offsetHeight))+'px';
      };
      if(b.newPage&&page.querySelector('.block')!==block){page=makePage();page.append(block)}
      fit();
      if(volgensBlad(page.querySelector('.block')!==block&&block.offsetTop+block.offsetHeight>1058)){
        page=makePage();page.append(block);fit();
      }
    }else if(volgensBlad(page.querySelector('.block')!==block&&(b.newPage||block.offsetTop+block.offsetHeight>1058))){
      page=makePage();page.append(block);
    }
    return page;
  }
  return {open,place};
})();
