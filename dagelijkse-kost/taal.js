const DagelijkseTaal = (() => {
  // De afmetingen moeten ook bij de eerste weergave en in een nieuwe
  // PDF-kopie bekend zijn, voordat de browser de prent opnieuw tekent.
  async function sizePictures(blocks) {
    const sizes = new Map();
    await Promise.all(blocks.map(async block => {
      if (!block.dailyLanguage || !block.html.includes('<img')) return;
      const template = document.createElement('template');
      template.innerHTML = block.html;
      const pictures = [...template.content.querySelectorAll('img[src]:not([data-line-copy])')]
        .filter(img => !img.style.aspectRatio && img.getAttribute('src'));
      if (!pictures.length) return;
      await Promise.all(pictures.map(async img => {
        const url = img.getAttribute('src');
        if (!sizes.has(url)) {
          const image = new Image();
          image.src = url;
          sizes.set(url, image.decode().then(() => image.naturalWidth + ' / ' + image.naturalHeight));
        }
        try {
          img.style.aspectRatio = await sizes.get(url);
        } catch {
          throw Error('De prent ‘' + (img.alt || 'afbeelding') + '’ kon niet geladen worden. Probeer opnieuw.');
        }
      }));
      block.html = template.innerHTML;
    }));
  }
  async function replaceContent(block,index,html,options={}){
    const next={...block,...options,html};
    await sizePictures([next]);
    if(state.blocks[index]===block)change(()=>state.blocks[index]=next,index,true);
  }

  function copyContent(root) {
    const copy = root.cloneNode(true);
    // Bewaar afleiders wanneer het aantal zinnen kleiner wordt.
    for(const bank of copy.querySelectorAll('.ov06-bank-woorden')){
      const words=new Set([...(bank.closest('.werkblad') || copy).querySelectorAll('.ov06-zin-rij[data-woord]')].map(n=>n.dataset.woord));
      for(const word of bank.querySelectorAll('.ov06-bank-woord')){
        if(!words.has(word.textContent.trim()))word.dataset.dailyAfleider='';
      }
    }
    const newLines=copy.querySelectorAll('canvas');
    root.querySelectorAll('canvas').forEach((canvas, i) => {
      const target = newLines[i];
      const image = document.createElement('img');
      image.dataset.lineCopy = '';
      if(canvas.closest('.to-prenten') && ['type6','type7'].includes(canvas.dataset.type)){
        // De enkele en dubbele schrijflijn liggen midden op een vierlijnig canvas.
        image.dataset.trimLine=canvas.dataset.type;
      }
      image.src = canvas.toDataURL();
      image.style.cssText = canvas.style.cssText;
      image.style.maxWidth = '100%';
      const height = canvas.getBoundingClientRect().height;
      if (height > 0) image.style.height = height + 'px';
      target.replaceWith(image);
    });
    copy.querySelectorAll('button,.no-print,.hint,.example,.support-note,.lesson-tip').forEach(node => {
      const text = node.textContent.trim();
      if (text.startsWith('Woorden om te kiezen:')) {
        const bank = document.createElement('p');
        bank.className = 'daily-required-word-bank';
        bank.textContent = text;
        node.replaceWith(bank);
      } else node.remove();
    });
    copy.querySelectorAll('img[src]').forEach(image => {
      image.src = new URL(image.getAttribute('src'), root.ownerDocument.baseURI).href;
    });
    return copy.outerHTML;
  }

  // Bewaar het verschil met de bronsleutel op de kleinste bijbehorende
  // oefening. Een rij neemt zo ook bij verwijderen of vervangen haar sleutel mee.
  function couple(question, solved) {
    if (!question || !solved || question.matches('canvas,img,button,script,style,.ov01-header,.ov01-voettekst,.ov01-stappen,.exercise-intro,.no-print')) return;
    if (question.dataset.dkColumn != null) return;
    const nodes = el => [...el.children].filter(n => !n.matches('button,script,style,.no-print,.oplossingen-badge,.ov01-header,.ov01-voettekst,.ov01-stappen'));
    const a=nodes(question), b=nodes(solved);
    if(question.matches('.to-mix-blok,.to-inhoud') && b.length>a.length){
      for(let j=b.length-1;j>=0 && b.length>a.length;j--){
        if(b[j].matches('small') && !a.some(n=>n.textContent===b[j].textContent))b.splice(j,1);
      }
    }
    if(question.matches('.ov04-kolom-lijnen') && question.closest('.ov04-blad,.spelling-shared-result')?.querySelector('[data-dk-column]'))return;
    if(question.matches('.ov07-lijn-cel,.ov08-lijn-cel,.to-lijn,.article-gap') && solved.textContent.trim() && !question.textContent.trim()){
      question.dataset.dkText=solved.textContent.trim();
      return;
    }
    const own = el => [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');
    const different = question.localName!==solved.localName || question.className!==solved.className ||
      own(question)!==own(solved) || a.length!==b.length ||
      question.matches('input') && question.checked!==solved.checked;
    if(!different && !question.matches('.rhyme-match,.ov44-rooster')){
      a.forEach((child,i)=>couple(child,b[i]));
      return;
    }
    const answer=solved.cloneNode(true);
    answer.querySelectorAll('button,.no-print,.oplossingen-badge,.ov01-header,.ov01-voettekst,.ov01-stappen,script,style').forEach(n=>n.remove());
    answer.querySelectorAll('img[src]').forEach(n=>n.src=new URL(n.getAttribute('src'),solved.ownerDocument.baseURI).href);
    question.dataset.dkAnswer=answer.outerHTML;
  }

  function languageKeys(win,host,override){
    const groups=new Map();
    for(const node of host.querySelectorAll('.page-body > [data-item-id]:not(.exercise-intro)')){
      const id=node.dataset.itemId;
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(node);
    }
    for(const [id,nodes] of groups){
      const config=override||win.DagelijkseTaalBron.config(id);
      if(!config)throw Error('De gekozen taalopdracht kon niet aan de sleutel gekoppeld worden.');
      const blocks=win.TaalGenerator.model(structuredClone(config.item),config.settings,true).blocks;
      const holder=win.document.createElement('div');
      holder.innerHTML=blocks.join('');
      const keys=[...holder.children];
      if(keys.length!==nodes.length)throw Error('De taalopdracht en sleutel hebben niet dezelfde oefeningen.');
      nodes.forEach((node,i)=>{
        const solved=keys[i];
        if(node.dataset.questionKey && solved.dataset.questionKey && node.dataset.questionKey!==solved.dataset.questionKey)
          throw Error('De volgorde van de taalvragen en antwoorden verschilt.');
        couple(node,solved);
      });
    }
  }

  // Enkele oudere modules schudden ook buiten hun eigen seed om.
  // Beperk de reproduceerbare volgorde tot de synchrone bronaanroep
  // in het lokale spellingframe, nooit tot de rest van de pagina.
  const seededFrames=new WeakSet();
  function pairOrder(win){
    const bundle=win.SpellingBundel;
    if(!bundle || seededFrames.has(bundle))return;
    const generate=bundle._renderItemHTML;
    bundle._renderItemHTML=function(item,solved){
      if(!['g2_ov01','ov11','ov12','ov15','ov16','ov17','ov21'].includes(item.categorie))
        return generate.call(this,item,solved);
      const original=win.Math.random;
      let seed=Number(item.seed)>>>0;
      try{
        win.Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        return generate.call(this,item,solved);
      }finally{win.Math.random=original}
    };
    seededFrames.add(bundle);
  }

  function spellingKeys(win,root,item,quick){
    const module=win.SpellingModules[quick?(quick.type==='meervoud'?'ov08':'ov04'):item.categorie];
    const hint=module?._woordMetHint;
    const original=module?.genereerBlad;
    const categories=win.SpellingZijbalk?.getAangevinkteCategorieIds;
    const variation=win.__zisaHoorVariatie;
    const seed=module?._seed;
    const columns=[];
    const holder=win.document.createElement('div');
    try{
      if(hint)module._woordMetHint=function(word,col,level,key,pair){
        columns.push({word:word.tekst,column:pair.kolommen.indexOf(col)});
        return hint.apply(this,arguments);
      };
      if(quick){
        module.genereerBlad=function(options){return original.call(this,options,true)};
        holder.append(win.SpellingShared.render(quick));
      }else{
        if(categories)win.SpellingZijbalk.getAangevinkteCategorieIds=()=>item.gekozenCategorieIdsSnapshot||[];
        holder.innerHTML=win.SpellingBundel._renderItemHTML(structuredClone(item),true);
      }
    }finally{
      if(categories)win.SpellingZijbalk.getAangevinkteCategorieIds=categories;
      if(module){
        module._seed=seed;
        module.genereerBlad=original;
        if(hint)module._woordMetHint=hint;
      }
      win.__zisaHoorVariatie=variation;
    }
    const sheet=quick?'.spelling-shared-result':'.werkblad';
    const keys=[...holder.querySelectorAll(sheet)];
    const pages=quick?[root]:[...root.querySelectorAll(sheet)];
    if(!pages.length || pages.length!==keys.length)throw Error('De spellingopdracht en de sleutel komen niet overeen.');
    let start=0;
    pages.forEach((page,i)=>{
      const solved=keys[i];
      if(columns.length){
        [...page.querySelectorAll('.ov04-woord')].forEach((word,index)=>{
          const entry=columns[start+index];
          if(entry && entry.column>=0){
            word.dataset.dkColumn=entry.column;
            word.dataset.dkWord=entry.word;
          }
        });
        start+=solved.querySelectorAll('.ov04-woord').length;
      }
      // Behoud ook bij een individueel vervangen woord de kolom uit de bron.
      page.querySelectorAll(spellingSortBank).forEach((bank,index)=>{
        const columns=solved.querySelectorAll(spellingSortBank)[index]?.nextElementSibling;
        if(!columns)return;
        const groups=[...columns.children].map(col=>{
          const copy=col.cloneNode(true);
          copy.querySelector('h3')?.remove();
          copy.querySelectorAll('br,p').forEach(el=>el.before(' · '));
          return copy.textContent.split(/[,·]/).map(s=>s.trim()).filter(Boolean);
        });
        bank.dataset.dkGroups=JSON.stringify(groups);
      });
      const grid=page.querySelector('.ov44-rooster');
      if(grid){
        if(grid.textContent!==solved.querySelector('.ov44-rooster')?.textContent)throw Error('Het woordrooster en de sleutel verschillen.');
        const words=[...solved.querySelectorAll('.ov44-antwoorden > div > span')];
        page.querySelectorAll('.ov44-antwoorden > div').forEach((row,j)=>row.dataset.dailyGridWord=words[j]?.textContent||'');
      }
      // De brontool voegt een aparte badge toe op de sleutel.
      const content=el=>[...el.children].filter(n=>!n.matches('.ov01-header,.ov01-stappen,.ov01-voettekst,.oplossingen-badge,button,.no-print,style,script'));
      const work=content(page),answers=content(solved);
      if(work.length===answers.length)work.forEach((el,j)=>couple(el,answers[j]));
      else couple(page,solved);
    });
  }

  function sortKeys(root){
    for(const bank of root.querySelectorAll('[data-dk-groups]')){
      const words=[...bank.querySelectorAll('.daily-sort-word')];
      const groups=bank.nextElementSibling;
      if(!groups || !words.length || words.some(w=>!w.dataset.dkGroup))continue;
      for(const node of [bank,groups,...groups.querySelectorAll('[data-dk-answer]')])delete node.dataset.dkAnswer;
      [...groups.children].forEach((col,i)=>{
        const entries=words.filter(n=>Number(n.dataset.dkGroup)===i);
        const lines=[...col.querySelectorAll('.ov11-lijn,.ov15-lijn,.ov40-lijn')];
        if(!lines.length)return;
        while(lines.length<entries.length){
          const line=lines.at(-1).cloneNode(true);
          lines.at(-1).after(line);
          lines.push(line);
        }
        entries.forEach((entry,k)=>lines[k].dataset.dkText=entry.textContent.trim());
      });
    }
    root.querySelectorAll('.spelling-shared-result,.ov04-blad').forEach(page=>{
      const words=[...page.querySelectorAll('[data-dk-column]')];
      if(!words.length)return;
      const groups=[...page.querySelectorAll('.ov04-kolom-lijnen')];
      groups.forEach((group,i)=>{
        const entries=words.filter(n=>Number(n.dataset.dkColumn)===i);
        while(group.lastElementChild && group.childElementCount<entries.length)
          group.append(group.lastElementChild.cloneNode(true));
        [...group.children].forEach((line,j)=>{
          delete line.dataset.dkAnswer;
          if(entries[j])line.dataset.dkText=entries[j].dataset.dkWord;
        });
      });
      words.forEach(word=>word.dataset.dkText=word.dataset.dkWord);
    });
  }
  function drawConnections(group){
    const box=group.getBoundingClientRect();
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
    svg.classList.add('match-lines');
    for(const left of group.querySelectorAll('[data-match-left]')){
      const right=[...group.querySelectorAll('[data-match-right]')].find(n=>n.dataset.matchRight===left.dataset.matchLeft);
      if(!right)continue;
      const line=document.createElementNS(svg.namespaceURI,'line');
      for(const [index,el] of [left,right].entries()){
        const rect=el.getBoundingClientRect();
        line.setAttribute('x'+(index+1),rect.left+rect.width/2-box.left);
        line.setAttribute('y'+(index+1),rect.top+rect.height/2-box.top);
      }
      line.setAttribute('stroke','#087565');
      line.setAttribute('stroke-width','2');
      svg.append(line);
    }
    group.append(svg);
  }

  // Pas na het pagineren tekenen. De originele elementen reserveren hun
  // plaats, ook als het antwoord langer of korter is dan de schrijflijn.
  function reserveKey(root){
    // Meet ook de sleutel bij de huidige kolombreedte, voor beide bladen.
    for(const node of root.querySelectorAll('.page-body [data-dk-answer]')){
      if(!node.matches('.question-block,p,div') || node.parentElement.closest('[data-dk-answer]') || node.querySelector('img,svg,canvas'))continue;
      const template=document.createElement('template');
      template.innerHTML=node.dataset.dkAnswer;
      const answer=template.content.firstElementChild;
      if(!answer||!node.offsetWidth||answer.querySelector('img,svg,canvas'))continue;
      answer.classList.add('day-solution');
      answer.style.cssText+=';position:absolute!important;visibility:hidden!important;margin:0!important;box-sizing:border-box!important;width:'+node.offsetWidth+'px!important';
      node.after(answer);
      window.dagLettermaat?.(answer);
      const h=answer.offsetHeight;
      answer.remove();
      node.style.minHeight=h+'px';
      node.style.boxSizing='border-box';
    }
  }
  function showKey(block){
    const host=block.querySelector('.daily-language-body');
    if(!host)return;
    const root=host.shadowRoot;
    host.classList.add('day-key');
    const scale=host.getBoundingClientRect().width/host.offsetWidth;
    const changes=[];
    for(const node of root.querySelectorAll('[data-dk-answer],[data-dk-text]')){
      if(node.parentElement?.closest('[data-dk-answer],[data-dk-text]'))continue;
      const rect=node.getBoundingClientRect();
      if(!rect.width || !rect.height)continue;
      const template=document.createElement('template');
      template.innerHTML=node.dataset.dkAnswer||'<span></span>';
      const answer=template.content.firstElementChild;
      if(!answer)continue;
      if(node.matches('.to-tekens > small') && answer.matches('small')){node.textContent=answer.textContent;node.style.cssText+=';display:block;white-space:normal;overflow-wrap:anywhere';continue}
      const lines=[...node.querySelectorAll('img[data-line-copy]')];
      answer.querySelectorAll('canvas').forEach((canvas,i)=>{
        if(lines[i])canvas.replaceWith(lines[i].cloneNode());
      });
      if(node.dataset.dkText){
        answer.textContent=node.dataset.dkText;
        answer.style.textAlign='center';
      }
      const width=rect.width/scale,height=rect.height/scale;
      const style=answer.style;
      for(const [key,value] of Object.entries({position:'absolute',top:'0px',left:'0px',right:'auto',bottom:'auto',
        margin:'0',width:width+'px','min-width':'0','max-width':'none','box-sizing':'border-box',
        'transform-origin':'top left','pointer-events':'none','z-index':'1'}))style.setProperty(key,value,'important');
      if(getComputedStyle(node).display==='inline')style.whiteSpace='nowrap';
      answer.classList.add('day-solution');
      changes.push({node,answer,rect,width,height});
    }
    host.style.position='relative';
    for(const {node,answer} of changes){
      const line=node.matches('.article-gap,.ov04-kolom-lijn,.ov07-lijn-cel,.ov08-lijn-cel,.to-lijn,.ov11-lijn,.ov15-lijn,.ov40-lijn');
      if(!line && !(answer.matches('.answer') && node.querySelector('img[data-line-copy]') && !node.textContent.trim()))node.style.opacity='0';
      node.after(answer);
      window.dagLettermaat?.(answer);
    }
    for(const {node,answer,rect,width,height} of changes){
      if(answer.matches('.match-solved'))drawConnections(answer);
      answer.querySelectorAll('.match-solved').forEach(drawConnections);
      // Een invulstreep heeft soms maar één pixel hoogte. De tekst hoort
      // boven de streep, met dezelfde lettergrootte als de zin.
      const line=height<10;
      const available=line?Math.max(22,parseFloat(getComputedStyle(node).fontSize)*1.5):height;
      if(answer.scrollHeight>available*1.25 && !answer.querySelector('img,svg,canvas')){
        for(const extra of [1.08,1.18,1.3,1.45]){
          answer.style.setProperty('width',Math.min(width*extra,(host.getBoundingClientRect().right-rect.left)/scale)+'px','important');
          if(answer.scrollHeight<=available*extra)break;
        }
      }
      const box=answer.getBoundingClientRect();
      const h=Math.max(answer.scrollHeight,box.height/scale);
      const w=Math.max(answer.scrollWidth,box.width/scale);
      const ratio=answer.textContent.trim()?1:Math.min(1,width/(w||1),available/(h||1));
      const x=(rect.left-box.left)/scale;
      const y=(rect.top-box.top)/scale+(line?-h*ratio:Math.max(0,(height-h*ratio)/2));
      answer.style.setProperty('left',x+'px','important');
      answer.style.setProperty('top',y+'px','important');
      if(ratio<1)answer.style.transform='scale('+ratio+')';
    }
  }

  function choose(kind) {
    const spelling = kind === 'spelling';
    library();
    const dialog = document.createElement('div');
    dialog.className = 'daily-language-dialog';
    dialog.innerHTML = `
      <div class="bundle-nav"><button type="button" class="daily-language-back">${icon("back")}Alle onderdelen</button>
      <strong>${spelling ? 'Spelling' : 'Taalsystematiek'}</strong></div>
      ${spelling ? '<div class="day-mode"><button type="button" class="active">Alle spellingdoelen</button><button type="button">Snelle keuze</button></div>' : ''}
      ${spelling ? `<label>Oefening <select><option value="eiij">Ei of ij</option><option value="auou">Au of ou</option><option value="klankgroepen">Klankgroepen</option><option value="meervoud">Meervouden</option></select></label>
      <label>Niveau <select><option value="basis">Basis</option><option value="kern">Kern</option></select></label>
      <label>Schrijflijnen <select><option value="type3">Vier lijnen</option><option value="type6">Enkele lijn</option><option value="type7">Dubbele lijn</option></select></label>
      <label>Aantal woorden <select>${[1,2,3,4,5,6,7,8].map(n=>`<option ${n===4?'selected':''}>${n}</option>`).join('')}</select></label>
      <label class="daily-spelling-limit">Aantal per deelopdracht
        <select id="spellingAantal">${Array.from({length:16},(_,i)=>`<option ${i===3?'selected':''}>${i+1}</option>`).join('')}<option value="0">Alles</option></select>
      </label>` : ''}
      ${spelling ? '<input type="checkbox" class="daily-full-spelling" hidden checked>' : ''}
      <iframe title="Bron voor ${kind}" src="./${kind}.html?dagelijkse-kost&v=${kind==='taalsystematiek'?'prenten3012':'los1'}"></iframe>
      <p role="status"></p><button type="button" class="daily-language-add primary">＋ Voeg toe aan werkblad</button>`;
    const frame = dialog.querySelector('iframe');
    const fullSpelling = dialog.querySelector('.daily-full-spelling');
    let sync=()=>{},clearChecked=()=>{};
    if(spelling){
      dialog.classList.add('daily-full-spelling-open');
      dialog.querySelectorAll('.day-mode button').forEach((tab,i)=>tab.onclick=()=>{
        fullSpelling.checked=i===0;
        fullSpelling.onchange();
        dialog.querySelectorAll('.day-mode button').forEach(b=>b.classList.toggle('active',b===tab));
        status.textContent='';
        sync();
      });
    }
    if (fullSpelling) fullSpelling.onchange = () => {
      frame.hidden = !fullSpelling.checked;
      dialog.classList.toggle('daily-full-spelling-open', fullSpelling.checked);
    };
    const button = dialog.querySelector('.daily-language-add');
    button.disabled=true;
    const status = dialog.querySelector('[role=status]');
    const libraryPanel = $('library');
    const close = () => {
      dialog.remove();
      library();
    };
    dialog.querySelector('.daily-language-back').onclick = close;
    libraryPanel.after(dialog);
    libraryPanel.hidden = true;
    const intro = document.querySelector('.intro');
    if (intro) intro.hidden = true;
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      button.disabled=false;
      if (spelling) {
        pairOrder(frame.contentWindow);
        // Alleen dit ingebedde keuzevenster levert losse oefeningen.
        // De paginering en bediening van de aparte A4-bundel horen hier niet bij.
        if(frame.contentWindow.SpellingA4)frame.contentWindow.SpellingA4.start=()=>{};
        doc.querySelector('[data-modus="werkblad"]')?.click();
        const make=doc.querySelector('#bundel-voeg-toe');
        const steps=doc.querySelector('#wb-stappenbalk');
        sync=()=>{
          const step=steps.querySelector('.actief')?.dataset.wbStap;
          button.hidden=fullSpelling.checked && step!=='3';
          button.disabled=fullSpelling.checked && make.disabled;
        };
        const observer=new MutationObserver(sync);
        observer.observe(steps,{attributes:true,subtree:true});
        observer.observe(make,{attributes:true});
        sync();
      } else {
        const catalog=doc.querySelector('#catalog');
        const chosen=()=>[...catalog.querySelectorAll('input[data-daily-choice]:checked')];
        sync=()=>{
          const count=chosen().length;
          button.disabled=!count;
          button.textContent=count?'＋ Voeg '+count+(count===1?' opdracht':' opdrachten')+' toe':'Kies een opdracht';
        };
        clearChecked=()=>{
          for(const input of chosen()){
            input.checked=false;
            input.dispatchEvent(new Event('change',{bubbles:true}));
          }
          sync();
        };
        catalog.addEventListener('change',sync);
        for(const id of ['catalogLevel','sentenceKind']){
          doc.getElementById(id)?.addEventListener('change',clearChecked,true);
        }
        clearChecked();
        const topic=doc.querySelector('#topic');
        topic.hidden=false;
        topic.removeAttribute('aria-hidden');
        topic.setAttribute('aria-label','Onderdeel');
        topic.onchange=()=>{
          const tab=[...doc.querySelectorAll('.topic-tabs button')].find(t=>t.dataset.topic===topic.value);
          tab?.click();
          clearChecked();
        };
        const count=doc.getElementById('count');
        if(count){
          const holder=doc.createElement('div');
          holder.className='day-pair';
          const level=doc.querySelector('#catalogLevel').closest('label');
          level.before(holder);
          holder.append(level,count.closest('label'));
          count.value='4';
          count.dispatchEvent(new Event('change',{bubbles:true}));
        }
      }
      const style=doc.createElement('style');
      style.textContent=`
        body{min-width:0!important;margin:0!important;background:#fff!important;font:14px Nunito,Arial,sans-serif!important}
        body>header,.topbar{display:none!important}
        select,input[type=number],input[type=text]{border:1px solid #cbd9e5!important;border-radius:8px!important;padding:6px 8px!important;font:inherit!important;max-width:100%}
        button{font-family:Nunito,Arial,sans-serif!important}
        input[type=checkbox],input[type=radio]{accent-color:#08786f}
        .primair{background:#08786f!important}
        .topic-tabs,#add,.workspace,.preview-tools,.config>.side-section,.config>h2:first-child,.config>details label:has(#title,#newPage,#symbols),.config>label:has(#hints),#hints~p.muted {display:none!important}
        .builder{display:block!important;padding:0!important;margin:0!important}
        .builder>.config{width:100%!important;max-width:none!important;margin:0!important;padding:12px!important;border:none!important;box-shadow:none!important;border-radius:0!important}
        .config #topic {background:#e6f6f1!important;color:#085451;font-weight:800!important;width:100%;margin:0 0 5px}
        .config label,.config select,.config summary,.config h3,.config p,.config .check{font-size:14px!important;line-height:1.28!important;margin:4px 0!important}
        .config .scene-options{margin:6px 0!important;padding:6px 9px!important;background:#f5faf9;border-color:#cddfdc}
        #articleOptions h3,#articleOptions .muted,.config>.muted{display:none!important}
        #catalog{display:grid!important;gap:3px!important;margin:7px 0!important}
        #catalog label{padding:5px!important;margin:0!important}
        .day-pair {display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .day-pair label{min-width:0;font-size:13px!important}
        .day-pair select{width:100%;margin-bottom:0!important}
        #catalog label *{font-size:13px!important}
        #catalog label>span{display:block;width:100%;font-weight:700}
        #catalog .task-level {display:inline-block;float:right;margin:0 0 0 4px;padding:2px 6px;font-size:12px!important}
        #catalog .choice:not(:has(:checked,:focus-visible)) small{display:none!important}
        #catalog small{clear:both;font-weight:400;margin:4px 0!important}
        #catalog .choice {border-radius:8px;align-items:start;gap:8px}
        #catalog .choice input{margin:2px 0}
        .zb-oefenvorm:not([open]) .zb-oef-tekst small,.zb-oefenvorm:not([open]) .zb-oef-uitleg{display:none!important}
        .zb-oef-titel{padding:7px!important;font-size:14px!important}
        .zb-oefenvorm{margin:4px 0!important}
        #graad-tabs button.actief,#wb-stappenbalk button.actief{color:#095c55!important;background:#e6f6f1!important;border-color:#97c6ba!important}

        #modus-werkblad.layout{display:block!important;height:100dvh!important;min-height:0!important;padding:0!important}
        .sidebar{width:100%!important;max-width:none!important;min-width:0!important;height:100%!important;padding:10px 12px!important;overflow:auto!important}
        .preview-paneel{position:fixed!important;left:120vw!important;top:0!important;width:800px!important}
        .zb-startintro,.zb-uitleg,.actie-knoppen,[data-wb-stap="4"],#modus-startscherm,#modus-weekdictee{display:none!important}
        #graad-tabs,#wb-stappenbalk{margin:0 0 6px!important;padding:0!important;display:flex!important;gap:4px!important}
        #graad-tabs button,#wb-stappenbalk button{flex:1;min-width:0!important;min-height:32px!important;padding:5px 2px!important;font-size:13px!important}
        #graad-tabs small,#graad-tabs .binnenkort,#wb-stappenbalk button span{display:none!important}
        #wb-stappenbalk button[hidden]{display:none!important}
        .zb-sectie,.zb-hoofdgroep,.wb-stap-nav{margin:5px 0!important}
        .zb-sectie-inhoud,.zb-sectie-titel,.zb-hoofdgroep>summary{padding:8px!important;font-size:14px!important}
        .wb-stap-nav button{font-size:13px!important;padding:8px!important}
      `;
      doc.head.append(style);
    });
    button.onclick = async () => {
      button.disabled = true;
      try {
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        const destination=state;
        let fragments;
        let spellingConfig;
        let fullSpellingConfigs = [];
        let languageConfigs = [];
        if (fullSpelling?.checked) {
          win.__dailyWordLimit=Number(dialog.querySelector("#spellingAantal").value);
          const before=new Set(win.SpellingBundel.items.map(item=>String(item.id)));
          doc.querySelector('#bundel-voeg-toe').click();
          await new Promise(resolve=>setTimeout(resolve,240));
          const wraps = [...doc.querySelectorAll('#preview .bundel-item-wrap')].filter(wrap =>
            !before.has(wrap.dataset.itemId) && !wrap.querySelector('.weekdictee-blad') &&
            !win.SpellingBundel.items.some(item => String(item.id) === wrap.dataset.itemId && item.categorie === 'weekdictee'));
          if (!wraps.length) throw Error('Kies een spellingdoel, woorden en een oefenvorm.');
          fullSpellingConfigs = wraps.map(wrap => {
            const item = win.SpellingBundel.items.find(entry => String(entry.id) === wrap.dataset.itemId);
            if(!item) throw Error('De spellingopdracht is niet meer beschikbaar. Kies ze opnieuw.');
            // De aparte bundel gebruikt DOM-elementen voor zijn A4-indeling.
            // Laat die in de brontool. Dagelijkse Kost maakt een eigen indeling.
            const {a4, ...gegevens} = item;
            return {
              item: structuredClone(gegevens),
              pool: structuredClone(item.gekozenWoordenSnapshot || win._weekdictee_gekozenWoorden || [])
            };
          });
          fragments = wraps.map((wrap, i) => {
            spellingKeys(win,wrap,fullSpellingConfigs[i].item);
            const copy = new DOMParser().parseFromString(copyContent(wrap), 'text/html');
            prepareSpellingBanks(copy, win.SpellingWoordenbibliotheek);
            return copy.body.firstElementChild.outerHTML;
          });
        } else if (spelling) {
          if (!win.SpellingShared) throw Error('Spelling wordt nog geladen.');
          const [type, niveau, lijntype, aantal] = [...dialog.querySelectorAll('select')].map(el => el.value);
          spellingConfig = { type, niveau, lijntype, aantal: Number(aantal), seed: Date.now() };
          const exercise = win.SpellingShared.render(spellingConfig);
          spellingKeys(win,exercise,null,spellingConfig);
          doc.body.append(exercise);
          win.SpellingSchrijflijnen.tekenAlle(exercise);
          fragments = [copyContent(exercise)];
        } else {
          if (!await win.DagelijkseTaalBron?.generate()) throw Error('Kies eerst een taalopdracht.');
          languageKeys(win,doc.getElementById('preview'));
          const bodies = [];
          for(const page of doc.querySelectorAll('#preview .page-body')){
            let part;
            for(const node of page.querySelectorAll(':scope > [data-item-id]')){
              if(!part || part.dataset.itemId!==node.dataset.itemId){
                part=page.cloneNode(false);
                part.dataset.itemId=node.dataset.itemId;
                bodies.push(part);
              }
              part.append(node);
            }
          }
          fragments = bodies.map(copyContent);
          languageConfigs = bodies.map(body => {
            const ids = new Set([...body.querySelectorAll('[data-item-id]')].map(node => node.dataset.itemId));
            return ids.size === 1 ? win.DagelijkseTaalBron?.config([...ids][0]) : null;
          });
          if (!fragments.length) throw Error('Voeg eerst een opdracht toe in Bundel Taalsystematiek.');
        }
        const response = await fetch('../' + kind + '/style.css');
        if (!response.ok) throw Error('De opmaak van de brontool kon niet worden geladen.');
        let css = await response.text();
        if(fullSpelling?.checked){
          for(const file of ['modules/graad2-ov01.css','thema-oefeningen.css']){
            const extra=await fetch('../spelling/'+file);
            if(extra.ok)css+='\n'+await extra.text();
          }
        }
        // Houd de opdracht bij elk deel als een taaloefening op meerdere bladen stond.
        const instructions = new Map();
        const items = fragments.map((html, i) => {
          const languageConfig = languageConfigs[i];
          if(languageConfig){
            const body=new DOMParser().parseFromString(html,'text/html').body;
            const key=languageConfig.item.id;
            const instruction=body.querySelector('.instruction')?.textContent.trim();
            if(instruction)instructions.set(key,instruction);
            else if(instructions.has(key))languageConfig.dailyInstruction=instructions.get(key);
          }
          const pictureLayout = languageConfig?.item.type === 'noun-pictures' && html.includes('picture-card');
          return {
            dailyLanguage: true,
            task: spelling ? 'Spelling' : 'Taalsystematiek',
            html, css, spellingConfig, languageConfig, fullSpellingConfig: fullSpellingConfigs[i],
            ...(pictureLayout ? {dailyWidth:'wide', dailyExercisesPerRow:3} : {})
          };
        });
        // Bij een klankmix heeft elke deelopdracht een eigen instructie.
        const tasks=items.flatMap(item=>{
          if(item.html.includes('ov38-verhaal')){
            const root=new DOMParser().parseFromString(item.html,'text/html').body;
            const stories=[...root.querySelectorAll('.werkblad:has(.ov38-verhaal)')];
            if(stories.length)return stories.slice(0,win.__dailyWordLimit||stories.length).map(sheet=>{
              const step=sheet.querySelector('.ov01-stappen')?.textContent||'';
              const tense=step.match(/\b(?:OVT|VTT)\b/)?.[0];
              return {...item,html:sheet.outerHTML,storyTask:tense?'Schrijf het verhaal opnieuw in de '+tense+'.':step.trim()};
            });
          }
          if(!item.html.includes('to-mix-blok'))return [item];
          const root=new DOMParser().parseFromString(item.html,'text/html').body;
          return [...root.querySelectorAll('.to-mix-blok')].map(part=>({
            ...item,html:'<div class="werkblad to-blad">'+part.outerHTML+'</div>'
          }));
        });
        const limit=fullSpelling?.checked?win.__dailyWordLimit:spellingConfig?.aantal;
        const sizes=limit?tasks.map(task=>limitSpelling(task,limit)):[];
        await sizePictures(tasks);
        if(!dialog.isConnected||state!==destination)return;
        if(fullSpelling?.checked)doc.querySelector('#wb-nog-een')?.click();
        change(() => state.blocks.push(...tasks), state.blocks.length, true);
        if(!spelling)clearChecked();
        status.textContent = 'Toegevoegd aan ' + document.querySelector('.week-tabs .active').title + '.';
        if(sizes.some(n=>n<limit))status.textContent+=sizes.includes(0)
          ? ' Een vaste opdracht blijft als geheel staan.'
          : ' Beschikbaar per deelopdracht: '+sizes.join(', ')+'.';
      } catch (error) {
        status.textContent = error.message;
      } finally {
        button.disabled = false;
        sync();
      }
    };
  }

  async function editSpelling(block, index, action, wordIndex) {
    const original = new DOMParser().parseFromString(block.html, 'text/html');
    const plural = block.spellingConfig.type === 'meervoud';
    const selector = plural ? '.ov08-rooster > [data-woord]' : '.ov04-woord';
    const wordKey = word => word.dataset.woord || word.textContent.trim();
    const words = [...original.querySelectorAll(selector)];
    if (!words.length || (action === 'remove' && words.length <= 1)) return;
    const frame = document.createElement('iframe');
    frame.style.cssText='position:fixed;left:-10000px;width:1100px;height:1100px';
    frame.src = './spelling.html?dagelijkse-kost&v=los1';
    try {
      await new Promise((resolve, reject) => {
        frame.onload = resolve;
        frame.onerror = reject;
        document.body.append(frame);
      });
      const win = frame.contentWindow;
      const count = words.length + (action === 'add' ? 1 : action === 'remove' ? -1 : 0);
      if (count > 8) return;
      const cfg = {...block.spellingConfig, aantal: count};
      const render = options => {
        const el=win.SpellingShared.render(options);
        spellingKeys(win,el,null,options);
        return el;
      };
      if (action === 'remove') words.splice(wordIndex, 1);
      else {
        const used = new Set(words.map(wordKey));
        const pool = render({...cfg, aantal: 8, seed: Date.now()});
        const candidate = DagKeuzes.pick(pool.querySelectorAll(selector),word => !used.has(wordKey(word)));
        if(action==='check')return Boolean(candidate);
        if (!candidate) throw Error('Geen ander woord gevonden met deze keuzes.');
        if (action === 'add') words.push(candidate);
        else words[wordIndex] = candidate;
      }
      const exercise = render(cfg);
      exercise.querySelector(plural ? '.ov08-rooster' : '.ov04-woorden-lijst')
        .replaceChildren(...words.map(word => win.document.importNode(word, true)));
      const columns = [...exercise.querySelectorAll('.ov04-kolom-lijnen')];
      columns.forEach(column => [...column.children].slice(Math.ceil(count / columns.length)).forEach(line => line.remove()));
      win.document.body.append(exercise);
      win.SpellingSchrijflijnen.tekenAlle(exercise);
      const html = copyContent(exercise);
      if (state.blocks[index] !== block) return;
      await replaceContent(block,index,html,{spellingConfig:cfg});
    } catch (error) {
      if(action==='check')return;
      Bundel.notice(error.message || 'Spelling kon niet worden aangepast.');
    } finally {
      frame.remove();
    }
  }

  // De twee kolommen van een verbindopdracht zijn afzonderlijk geschud.
  // Zoek de rechterhelft op sleutel, nooit op dezelfde rijpositie.
  function removePair(block,index,groupIndex,key){
    const doc=new DOMParser().parseFromString(block.html,'text/html');
    const group=doc.querySelectorAll('.rhyme-match')[groupIndex];
    if(!group)return;
    const cut=node=>{
      const left=[...node.querySelectorAll('[data-match-left]')].find(n=>n.dataset.matchLeft===key);
      const right=[...node.querySelectorAll('[data-match-right]')].find(n=>n.dataset.matchRight===key);
      if(!left||!right)return false;
      const row=left.closest('.rhyme-match-row');
      if(!row)return false;
      if(!row.contains(right))right.parentElement.replaceWith(row.lastElementChild);
      row.remove();
      return true;
    };
    if(!cut(group))return;
    if(!group.children.length){
      group.closest('.question-block')?.remove();
      if(!doc.querySelector('.rhyme-match'))return dropTask(block,index);
    }else{
      // Een toelichting kan de oplossing op het omringende blok plaatsen.
      const owner=group.closest('[data-dk-answer]');
      if(!owner)return;
      const solved=new DOMParser().parseFromString(owner.dataset.dkAnswer,'text/html').body.firstElementChild;
      if(!cut(solved))return;
      owner.dataset.dkAnswer=solved.outerHTML;
    }
    if(state.blocks[index]===block)change(()=>state.blocks[index]={...block,html:doc.body.innerHTML},index,true);
  }
  // Bij sorteervragen en rijmparen verandert ook de gezamenlijke sleutel.
  // Laat de bron dezelfde reeks (zelfde seed) zonder de gekozen sleutel tekenen.
  async function removeLinked(block,index,key){
    const config=structuredClone(block.languageConfig);
    const doc=new DOMParser().parseFromString(block.html,'text/html');
    const selector='.sort-word[data-question-key],.rhyme-words [data-question-key]';
    const remaining=new Set([...doc.querySelectorAll(selector)].map(n=>n.dataset.questionKey));
    remaining.delete(key);
    if(!remaining.size)return dropTask(block,index);
    const frame=document.createElement('iframe');
    frame.style.cssText='position:fixed;left:-10000px;width:1100px;height:1100px';
    frame.src='./taalsystematiek.html?dagelijkse-kost&v=prenten3012';
    try{
      await new Promise(resolve=>{frame.onload=resolve;document.body.append(frame)});
      const win=frame.contentWindow;
      const host=win.document.createElement('div');
      host.className='export-host';win.document.body.append(host);
      const model=win.TaalGenerator.model(structuredClone(config.item),config.settings,false);
      host.innerHTML=model.blocks.join('');
      const removed=new Set(config.item.removed||[]);
      host.querySelectorAll(selector).forEach(n=>{
        if(!remaining.has(n.dataset.questionKey))removed.add(n.dataset.questionKey);
      });
      config.item.removed=[...removed];
      host.replaceChildren();
      await win.DagelijkseTaalBron.render(host,config);
      languageKeys(win,host,config);
      const body=host.querySelector('.page-body');
      const keys=new Set([...body.querySelectorAll(selector)].map(n=>n.dataset.questionKey));
      if(keys.size!==remaining.size||[...keys].some(k=>!remaining.has(k)))throw Error('Controleer de woorden van deze opdracht.');
      const html=copyContent(body);
      await replaceContent(block,index,html,{languageConfig:config});
    }catch(error){Bundel.notice(error.message)}
    finally{frame.remove()}
  }
  function pairButtons(root,block,index){
    root.querySelectorAll('.sort-word[data-question-key],.rhyme-words [data-question-key]').forEach(word=>{
      const btn=document.createElement('button');
      btn.type='button';btn.className='no-print';btn.title=word.matches('.sort-word')?'Verwijder dit woord':'Verwijder dit rijmpaar';
      btn.setAttribute('aria-label',btn.title);btn.textContent='−';
      btn.onclick=()=>removeLinked(block,index,word.dataset.questionKey);
      word.append(btn);
    });
    root.querySelectorAll('.rhyme-match').forEach((group,j)=>{
      for(const marker of group.querySelectorAll('[data-match-left]')){
        const btn=document.createElement('button');
        btn.type='button';btn.className='no-print';btn.title='Verwijder dit paar';
        btn.setAttribute('aria-label',btn.title);btn.textContent='−';
        btn.onclick=()=>removePair(block,index,j,marker.dataset.matchLeft);
        marker.closest('.rhyme-match-row')?.append(btn);
      }
    });
  }
  function questionSelector(block) {
    const type = block.languageConfig?.item.type;
    if (['noun-sort','rhyme-color'].includes(type))return null;
    if (['rhyme-match','syn-match','adj-match','punct-interrogative-link'].includes(type))return '.daily-language-set';
    if (['article-change', 'article-singular'].includes(type)) return '.rewrite-grid > .rewrite-cell';
    if (type === 'article-word') return '.article-cell[data-question-key]';
    if (type === 'noun-pictures') return '.picture-card[data-question-key],.picture-sentence[data-question-key]';
    if (type === 'punct-fill') return '.punct-item[data-question-key]';
    if (type === 'adj-pictures') return '.adj-picture[data-question-key]';
    if (type === 'dimin-write') return '.grammar-word-row[data-question-key]';
    if (['adj-replace', 'adj-add'].includes(type)) return '.dimin-pair > [data-question-key]';
    if (['punct-find', 'punct-complete', 'punct-write', 'capital-find', 'capital-fix', 'capital-choice'].includes(type)) {
      return '.question-block[data-question-key]:not([data-question-key="row-100"])';
    }
    return type ? '[data-question-key]:not(:has([data-question-key])):not([data-question-key="row-100"])' : null;
  }

  function groupLanguageSet(root, type) {
    if (['rhyme-match', 'syn-match', 'adj-match', 'punct-interrogative-link'].includes(type)) {
      root.querySelectorAll('.question-block:has(.rhyme-match)').forEach((group, i) => {
        group.classList.add('daily-language-set');
        group.dataset.questionKey = 'row-set-' + i;
      });
    } else if (type === 'noun-sort') {
      for (const [i, bank] of [...root.querySelectorAll('.question-block:has(.word-bank)')].entries()) {
        if (bank.closest('.daily-language-set')) continue;
        const grid = (bank.nextElementSibling?.querySelector('.sort-grid') ? bank.nextElementSibling : null) ||
          bank.closest('.page-body')?.parentElement?.nextElementSibling?.querySelector('.page-body > .question-block:has(.sort-grid)');
        if (!grid?.querySelector('.sort-grid')) continue;
        const group = bank.ownerDocument.createElement('div');
        group.className = 'daily-language-set';
        group.dataset.questionKey = 'row-set-' + i;
        bank.before(group);
        group.append(bank, grid);
      }
    }
  }

  async function editRewrite(block, index, action, rowIndex) {
    const doc = new DOMParser().parseFromString(block.html, 'text/html');
    groupLanguageSet(doc, block.languageConfig?.item.type);
    const selector = questionSelector(block);
    if (!selector) return;
    const rows = [...doc.querySelectorAll(selector)];
    if (!rows.length || (action === 'remove' && rows.length < 2)) return;
    const frame = document.createElement('iframe');
    try {
      if (action !== 'remove') {
        frame.src = './taalsystematiek.html?dagelijkse-kost&v=prenten3012';
        frame.style.cssText = 'position:fixed;left:-10000px;width:1100px;height:1100px';
        await new Promise(resolve => {
          frame.onload = resolve;
          document.body.append(frame);
        });
        const source = frame.contentDocument;
        const config = structuredClone(block.languageConfig);
        config.item.count = selector === '.daily-language-set'
          ? config.item.count
          : Math.min(8, rows.length + 2);
        config.item.seed = crypto.getRandomValues(new Uint32Array(1))[0];
        const host = source.createElement('div');
        host.className = 'export-host';
        source.body.append(host);
        // Bij de zoekprent zijn alle invullijnen leeg. Het voorbeeldantwoord
        // onderscheidt de voorwerpen op dezelfde prent.
        const key = row => config.item.type==='scene' && row.querySelector('[data-dk-answer]')
          ? row.querySelector('[data-dk-answer]').dataset.dkAnswer
          : row.dataset.questionKey.startsWith('row-')
          ? row.textContent.trim().replace(/\s+/g, ' ')
          : row.dataset.questionKey;
        const used = new Set(rows.map(key));
        let next;
        for (let attempt = 0; attempt < 8 && !next; attempt++) {
          host.replaceChildren();
          config.item.seed = crypto.getRandomValues(new Uint32Array(1))[0];
          await frame.contentWindow.DagelijkseTaalBron.render(host, config);
          languageKeys(frame.contentWindow,host,config);
          groupLanguageSet(host, config.item.type);
          const candidates = [...host.querySelectorAll(selector)]
            .map(row => new DOMParser().parseFromString(copyContent(row), 'text/html').body.firstElementChild);
          next = DagKeuzes.pick(candidates, row => !used.has(key(row)));
        }
        if(action==='check')return Boolean(next);
        if (!next) throw Error('Geen nieuwe woordgroep gevonden met deze keuzes.');
        const candidate = next;
        if (action === 'add') rows.at(-1).after(candidate);
        else rows[rowIndex].replaceWith(candidate);
      } else {
        const row=rows[rowIndex];
        const parent=row.parentElement;
        row.remove();
        if(parent.matches('.dimin-pair,.alphabet-card-grid,.picture-pair,.rewrite-grid')&&!parent.children.length)parent.remove();
      }
      if (state.blocks[index] !== block) return;
      await replaceContent(block,index,doc.body.firstElementChild.outerHTML);
    } catch (error) {
      if(action==='check')return;
      Bundel.notice(error.message || 'De woordgroep kon niet worden aangepast.');
    } finally {
      frame.remove();
    }
  }

  const spellingSortBank = '.ov11-basis-woordbank,.ov15-woordbank:has(+.ov15-kolommen),.ov40-bank:has(+.ov40-kolommen)';
  function prepareSpellingBanks(root, library) {
    const strongVerbs = library?.graad2?.['werkwoorden-ovt-sterk-g2']?.woorden || [];
    root.querySelectorAll('.ov32-kaarten').forEach(group => {
      const bank = group.previousElementSibling;
      if (!bank?.matches('.ov32-woordbank')) return;
      const rows = [...group.children];
      rows.forEach(row => {
        const verb = row.querySelector('b')?.textContent.replace(/^\d+\.\s*/, '').trim();
        const answer = strongVerbs.find(word => word.tekst === verb)?.ovt?.ik;
        if (answer) row.dataset.dailyBankWord = answer;
      });
      if (rows.length && rows.every(row => row.dataset.dailyBankWord)) bank.dataset.dailyLinkedBank = '';
    });
    root.querySelectorAll('.ov43-zinnen').forEach(group => {
      const bank = group.previousElementSibling;
      if (!bank?.matches('.ov40-bank')) return;
      const entries = bank.textContent.split('·').map(word => word.trim());
      [...group.children].forEach((row, i) => { if (entries[i]) row.dataset.dailyBankWord = entries[i]; });
      if (group.children.length === entries.length) bank.dataset.dailyLinkedBank = '';
    });
    root.querySelectorAll(spellingSortBank).forEach(bank => {
      if (bank.querySelector('.daily-sort-word')) return;
      const words = bank.textContent.split('·').map(word => word.trim()).filter(Boolean);
      bank.replaceChildren(...words.map(word => {
        const token = bank.ownerDocument.createElement('span');
        token.className = 'daily-sort-word';
        token.textContent = word;
        const group=JSON.parse(bank.dataset.dkGroups||'[]').findIndex(g=>g.includes(word));
        if(group>=0)token.dataset.dkGroup=group;
        return token;
      }));
    });
  }

  const fullWordSelector = [
    '[data-woord]:not(button)', '[data-woord-tekst]:not(button)', '.ov04-woord',
    '.ov11-kaart', '.ov11-zin', '.ov12-kaart', '.ov12-context', '.ov12-foutzin', '.g2-ov01-zin', '.ov13-zin', '.ov14-zin', '.ov15-grid > .ov15-kaart', '.ov15-zin',
    '.ov16-basisrij', '.ov16-zin', '.ov16-tekst > p', '.ov22-kaarten > .ov22-kaart', '.ov22-zin',
    '.ov27-zin', '.ov28-kaart', '.ov29-kaart', '.ov30-kaart', '.ov31-zin',
    '.ov32-kaart', '.ov35-kaart', '.ov38-rij', '.ov39-zin',
    '.ov41-kaart', '.ov42-foutkaart', '.ov43-zin',
    '.to-tweekolommen > div','.to-vraag:not(.to-prentvraag .to-vraag)','.to-verbind-woorden>.to-lijn','.to-kolommen section>.to-lijn',
    '.to-zinrij','.to-tekenzin','.to-bedek tbody>tr','.g2-ov01-tabel tbody>tr','.g2-ov01-kern-cel',
    '.ov22-koppelen>div','.ov22-mixlijst>div','.ov43-zelf-zinnen>div',
    '.ov08-invul-zin','.ov16-onr-rij','.ov07-verhaal-zin','.ov06-uitbreiding-rij',
    '.to-afwijkend', '.to-codewoorden > div', '.to-prenten > div', '.to-prentvraag', '.daily-sort-word',
    '.ov44-antwoorden > div'
  ].join(',');
  // Houd de antwoordlijnen en woordbanken gelijk bij inkorten en verwijderen.
  function syncWords(root) {
    for(const sheet of root.querySelectorAll('.werkblad')){
      sheet.querySelectorAll('.ov10-noteer-nr').forEach((n,i)=>n.textContent=(i+1)+'.');
      sheet.querySelectorAll('.ov10-vb-mini').forEach(n=>{if(!n.querySelector('.ov10-basis-noteer-rij'))n.remove()});
      sheet.querySelectorAll('.ov22-mixlijst:empty,.ov22-zinnen:empty').forEach(n=>n.remove());
    }
    for(const sheet of root.querySelectorAll('.werkblad:has(.ov40-extra-rooster)')){
      const keep=new Set([...sheet.querySelectorAll('.ov40-bank .daily-sort-word')].map(n=>n.textContent.trim()));
      if(!keep.size)continue;
      let index=0;
      for(const row of sheet.querySelectorAll('.ov40-extra-woord')){
        const key=row.querySelector('.ov40-extra-delen')?.dataset.dkAnswer;
        if(!key)continue;
        const word=new DOMParser().parseFromString(key,'text/html').body.textContent.trim();
        if(!keep.has(word))row.remove();
        else row.querySelector('b').textContent=(++index)+'.';
      }
    }
    for(const bank of root.querySelectorAll('[data-daily-linked-bank]')){
      const entries=[...bank.nextElementSibling.children].map(row=>row.dataset.dailyBankWord).filter(Boolean);
      if(bank.nextElementSibling.matches('.ov32-kaarten'))entries.sort((a,b)=>a.localeCompare(b,'nl'));
      delete bank.dataset.dkAnswer;
      bank.textContent=entries.join(' · ');
    }
    for(const bank of root.querySelectorAll('.ov22-woordbank')){
      const keys=[...root.querySelectorAll('.ov22-koppelen>div')].map(n=>n.dataset.dkAnswer||n.querySelector('[data-dk-answer]')?.dataset.dkAnswer||'').join(' ');
      const chosen=bank.textContent.split('·').map(w=>w.trim()).filter(w=>keys.includes(w));
      if(chosen.length)bank.textContent=chosen.join(' · ');
    }
    for(const bank of root.querySelectorAll('.to-bank,.ov06-bank-woorden')){
      const area=bank.closest('.to-mix-blok,.werkblad');
      const words=[...area.querySelectorAll('.to-lijn[data-dk-text],.ov06-zin-rij[data-woord]')].map(n=>n.dataset.dkText||n.dataset.woord);
      if(!words.length)continue;
      if(bank.matches('.to-bank')){
        const visible=bank.textContent.split('·').map(w=>w.trim()).filter(w=>words.includes(w));
        if(words.every(w=>visible.includes(w)))bank.textContent=visible.join(' · ');
      }else{
         const missing=new Set(words);
         const spare=[];
         for(const entry of bank.querySelectorAll('.ov06-bank-woord')){
           if(missing.delete(entry.textContent.trim()))delete entry.dataset.dailyAfleider;
           else if(!entry.hasAttribute('data-daily-afleider'))spare.push(entry);
         }
         for(const word of missing){
           const entry=spare.pop() || bank.ownerDocument.createElement('span');
           entry.className='ov06-bank-woord';
           entry.textContent=word;
           if(!entry.parentNode)bank.insertBefore(entry,bank.children[Math.floor(Math.random()*(bank.children.length+1))] || null);
         }
         spare.forEach(entry=>entry.remove());
       }
    }
    for(const group of root.querySelectorAll('.to-verbind')){
      const words=[...group.parentElement.querySelectorAll('.to-verbind-woorden>.to-lijn')].map(n=>n.dataset.dkText);
      if(!words.length||words.some(w=>!w)||words.length!==group.firstElementChild.children.length)continue;
      const ends=[...group.firstElementChild.children].map((n,i)=>words[i].slice(n.textContent.replace('●','').trim().length));
      for(const end of [...group.lastElementChild.children]){
        if(!ends.includes(end.textContent.replace('●','').trim()))end.remove();
      }
    }
    for(const bank of root.querySelectorAll(spellingSortBank)){
      const words=[...bank.querySelectorAll('.daily-sort-word')];
      const groups=bank.nextElementSibling;
      if(!words.length||!groups||words.some(w=>w.dataset.dkGroup==null))continue;
      [...groups.children].forEach((col,i)=>{
        const lines=col.querySelectorAll('.ov11-lijn,.ov15-lijn,.ov40-lijn');
        const n=Math.max(1,...[...groups.children].map((_,k)=>words.filter(w=>+w.dataset.dkGroup===k).length));
        [...lines].slice(n).forEach(n=>n.remove());
      });
    }
    for(const sheet of root.querySelectorAll('.ov04-blad,.spelling-shared-result')){
      const groups=sheet.querySelectorAll('.ov04-kolom-lijnen');
      const words=sheet.querySelectorAll('.ov04-woord');
      for(const group of groups)[...group.children].slice(Math.ceil(words.length/groups.length)).forEach(n=>n.remove());
    }
    for(const row of root.querySelectorAll('.ov01-rooster-rij,.ov07-rij,.ov08-rij,.to-tweekolommen')){
      if(!row.children.length)row.remove();
    }
  }
  // Verwijder of vervang de bijbehorende delen op hun eigen plaats.
  function spellingParts(node){
    const i=[...node.parentElement.children].indexOf(node);
    if(node.matches('.ov07-verhaal-zin')){
      const area=node.closest('.ov07-uitbreiding-container').querySelector('.ov07-verhaal-schrijf');
      const answer=new DOMParser().parseFromString(area.dataset.dkAnswer,'text/html').body.firstElementChild;
      return {parts:[answer.querySelectorAll('.ov07-verhaal-zin')[i]],save:()=>area.dataset.dkAnswer=answer.outerHTML};
    }
    if(!node.matches('.ov10-basis-noteer-rij'))return;
    const mini=node.closest('.ov10-vb-mini');
    if(mini){
      const left=mini.querySelectorAll('.ov10-vb-links .ov10-vb-item')[i];
      const end=node.dataset.woord.slice(left.firstElementChild.textContent.trim().length);
      const right=[...mini.querySelectorAll('.ov10-vb-rechts .ov10-vb-item')].find(n=>n.lastElementChild.textContent.trim()===end);
      return {parts:[left,right]};
    }
    const grid=node.closest('.ov10-basis-inhoud');
    return {parts:[grid.querySelectorAll('.ov10-basis-afb-cel')[i],grid.querySelectorAll('.ov10-basis-rij')[i]]};
  }
  function editParts(node,source,append){
    const current=spellingParts(node);
    if(!current)return;
    const next=source&&spellingParts(source);
    current.parts.forEach((part,i)=>{
      if(!source)part.remove();
      else if(append)part.after(next.parts[i].cloneNode(true));
      else part.replaceWith(next.parts[i].cloneNode(true));
    });
    current.save?.();
  }
  function removeWord(node){
    editParts(node);
    if(node.matches('.to-verbind-woorden>.to-lijn')){
      const i=[...node.parentElement.children].indexOf(node);
      node.closest('.to-inhoud,.to-mix-blok,.werkblad')?.querySelector('.to-verbind>div:first-child')?.children[i]?.remove();
    }
    node.remove();
  }
  function limitSpelling(block,limit){
    const doc=new DOMParser().parseFromString(block.html,'text/html');
    const words=block.spellingConfig?[...doc.querySelectorAll('.ov04-woord,.ov08-rooster [data-woord]')]:fullWords(doc);
    if(!words.length)return 0;
    const pages=new Set(words.map(n=>n.closest('.werkblad')).filter(Boolean));
    words.slice(limit).reverse().forEach(removeWord);
    for(const page of pages)if(!page.querySelector(fullWordSelector))page.remove();
    syncWords(doc);
    block.html=doc.body.innerHTML;
    return Math.min(limit,words.length);
  }
  function dropTask(block,index){
    if(state.blocks[index]===block)change(()=>state.blocks.splice(index,1),null,true);
  }
  function fullWords(root) {
    return [...root.querySelectorAll(fullWordSelector)]
      .filter(node => !node.querySelector(fullWordSelector) &&
        (node.matches('.daily-sort-word,.ov22-koppelen>div') || ![...node.closest('.werkblad')?.querySelectorAll('.ov40-bank,.ov15-woordbank,.ov22-woordbank,.ov32-woordbank') || []]
          .some(bank => !bank.matches(spellingSortBank) && !bank.hasAttribute('data-daily-linked-bank'))));
  }

  const fullWordSource = node => node.dataset.woord || node.dataset.woordTekst;
  const sourceNumber = node => {
    const label = node.querySelector('.ov06-nr, b');
    return label && /^\d+\.(?:\s|$)/.test(label.textContent) ? label : null;
  };
  function numberSpellingGroup(group) {
    fullWords(group).filter(node => node.parentElement === group).forEach((node, i) => {
      const label = sourceNumber(node);
      if (!label) return;
      if(node.dataset.dkAnswer){
        const fragment=new DOMParser().parseFromString(node.dataset.dkAnswer,'text/html');
        const text=sourceNumber(fragment)?.firstChild;
        if(text?.nodeType===3)text.data=text.data.replace(/^\d+\./,(i+1)+'.');
        node.dataset.dkAnswer=fragment.body.innerHTML;
      }
      const firstText = label.firstChild;
      if (firstText?.nodeType === 3) firstText.data = firstText.data.replace(/^\d+\./, (i + 1) + '.');
    });
  }
  async function editSpellingGrid(block, index, action, position) {
    const config = block.fullSpellingConfig;
    const doc = new DOMParser().parseFromString(block.html, 'text/html');
    const rows = [...doc.querySelectorAll('.ov44-antwoorden > div')];
    const words = rows.map(row => row.dataset.dailyGridWord);
    if (words.some(word => !word)) return Bundel.notice('Maak dit woordrooster opnieuw om de verborgen woorden te kunnen aanpassen.');
    const normalize = text => text.replace(/^hij\s+/i, '');
    const replacement = DagKeuzes.pick(config.pool,word => !words.includes(normalize(word.tekst)));
    if(action==='check')return Boolean(replacement);
    if (action !== 'remove' && !replacement) return Bundel.notice('Er zijn geen ongebruikte woorden in je selectie.');
    if (action === 'add') words.push(normalize(replacement.tekst));
    else if (action === 'renew') words[position] = normalize(replacement.tekst);
    else words.splice(position, 1);
    const frame = document.createElement('iframe');
    frame.src = './spelling.html?dagelijkse-kost&v=los1';
    frame.style.cssText = 'position:fixed;left:-10000px;width:1100px;height:1100px';
    try {
      await new Promise(resolve => { frame.onload = resolve; document.body.append(frame); });
      const source = frame.contentWindow;
      source.__dailyGridWords = words.map(tekst => ({tekst}));
      source.SpellingZijbalk.getAangevinkteCategorieIds = () => config.item.gekozenCategorieIdsSnapshot || [];
      const host = source.document.createElement('div');
      host.innerHTML = source.SpellingBundel._renderItemHTML(structuredClone(config.item), false);
      source.document.body.append(host);
      source.SpellingSchrijflijnen.tekenAlle(host);
      spellingKeys(source,host,config.item);
      const rendered = new DOMParser().parseFromString(copyContent(host), 'text/html');
      const updated = [...rendered.querySelectorAll('.ov44-antwoorden > div')];
      if (updated.length !== words.length) throw Error('Het bronrooster kon niet worden aangepast.');
      updated.forEach((row, i) => row.dataset.dailyGridWord = words[i]);
      for (const selector of ['.ov44-rooster', '.ov44-antwoorden', '.ov01-stappen']) {
        doc.querySelector(selector).replaceWith(rendered.querySelector(selector));
      }
      if (state.blocks[index] === block) await replaceContent(block,index,doc.body.firstElementChild.outerHTML);
    } catch (error) {
      Bundel.notice(error.message);
    } finally { frame.remove(); }
  }
  const fullWordKey = node => node.dataset.dailyGridWord || fullWordSource(node) ||
    (node.textContent.trim().replace(/^\d+\.\s*/, '') + '|' +
      [...node.querySelectorAll('img:not([data-line-copy])')].map(img => img.getAttribute('src')).join('|'));

  async function editFullSpelling(block, index, action, position) {
    const config = block.fullSpellingConfig;
    const documentCopy = new DOMParser().parseFromString(block.html, 'text/html');
    const words = fullWords(documentCopy);
    if (!words.length || (action === 'remove' && words.length === 1)) return;
    const target = words[position ?? words.length - 1];
    if (!target) return;
    const targetGroup = target.parentElement;
    if (block.fullSpellingConfig.item.categorie === 'ov44') {
      return editSpellingGrid(block, index, action, position);
    }
    const frame = document.createElement('iframe');
    try {
      if (action !== 'remove') {
        const targetSheet = target.closest('.werkblad');
        const targetSheetIndex = [...documentCopy.querySelectorAll('.werkblad')].indexOf(targetSheet);
        const used = new Set(words.filter(word => word.parentElement === targetGroup).map(fullWordKey));
        const available = config.pool.filter(word => !used.has(word.tekst));
        const keyed = Boolean(fullWordSource(target));
        if (keyed && !available.length && action==='check')return false;
        if (keyed && !available.length) throw Error('Kies meer woorden in Bundel Spelling om een ander woord te kunnen gebruiken.');
        frame.src = './spelling.html?dagelijkse-kost&v=los1';
        frame.style.cssText = 'position:fixed;left:-10000px;width:1100px;height:1100px';
        await new Promise(resolve => {
          frame.onload = resolve;
          document.body.append(frame);
        });
        const source = frame.contentWindow;
        pairOrder(source);
        source.__dailySpellingCandidates = true;
        const item = structuredClone(config.item);
        const module = source.SpellingModules[item.categorie];
        if (['ov09', 'ov45'].includes(item.categorie) && module) {
          module._actieveGraad = () => Number(item.opties?.graad || item.graad || (item.categorie === 'ov45' ? 2 : 1));
        }
        // Sorteerkolommen hebben hun volledige bronselectie nodig om
        // dezelfde klankparen te blijven herkennen.
        const sorting = item.categorie === 'ov04';
        item.gekozenWoordenSnapshot = keyed ? available : config.pool;
        const host = source.document.createElement('div');
        source.document.body.append(host);
        const allowed = new Set(available.map(word => word.tekst));
        let candidate;
        for (let attempt = 0; attempt < (keyed ? 5 : 16) && !candidate; attempt++) {
          item.seed = crypto.getRandomValues(new Uint32Array(1))[0];
          if (item.opties) item.opties.seed = item.seed;
          if (!keyed && attempt && config.pool.length) {
            const start = attempt % config.pool.length;
            item.gekozenWoordenSnapshot = [...config.pool.slice(start), ...config.pool.slice(0, start)];
          }
          const sidebar = source.SpellingZijbalk;
          const getCategories = sidebar?.getAangevinkteCategorieIds;
          if (getCategories && Array.isArray(item.gekozenCategorieIdsSnapshot)) {
            sidebar.getAangevinkteCategorieIds = () => item.gekozenCategorieIdsSnapshot;
          }
          try {
            host.innerHTML = source.SpellingBundel._renderItemHTML(item, false);
            spellingKeys(source,host,item);
          } finally {
            if (getCategories) sidebar.getAangevinkteCategorieIds = getCategories;
          }
          prepareSpellingBanks(host, source.SpellingWoordenbibliotheek);
          const sheet = host.querySelectorAll('.werkblad')[targetSheetIndex];
          if (sorting && (!sheet || [...sheet.querySelectorAll('.ov04-kolom-titel')].map(e => e.textContent).join('|') !==
              [...targetSheet.querySelectorAll('.ov04-kolom-titel')].map(e => e.textContent).join('|'))) continue;
          const scoped = sorting || target.matches('.daily-sort-word');
          candidate = DagKeuzes.pick(fullWords(scoped ? (sheet || host) : host),word => !used.has(fullWordKey(word))
            && (!keyed || allowed.has(fullWordSource(word))) && word.className === target.className
            && (!target.dataset.dailyBankWord || (word.dataset.dailyBankWord &&
              ![...targetGroup.children].some(row => row.dataset.dailyBankWord === word.dataset.dailyBankWord))));
        }
        if(action==='check')return Boolean(candidate);
        if (!candidate) throw Error('Deze oefenvorm levert met de gekozen woorden geen los vervangbaar woord.');
        source.SpellingSchrijflijnen.tekenAlle(host);
        const clean = new DOMParser().parseFromString(copyContent(candidate), 'text/html').body.firstElementChild;
        // Wordt een afleider het antwoord, vul dan de woordbank opnieuw aan.
        const bank=target.closest('.werkblad')?.querySelector('.ov06-bank-woorden');
        if(bank){
          const promoted=[...bank.querySelectorAll('[data-daily-afleider]')].find(n=>n.textContent.trim()===clean.dataset.woord);
          if(promoted){
            const usedWords=new Set([...bank.children].map(n=>n.textContent.trim()));
            const extra=action==='renew' ? target.dataset.woord : config.pool.find(w=>!usedWords.has(w.tekst))?.tekst;
            if(extra)promoted.textContent=extra;
          }
        }
        editParts(target,candidate,action==='add');
        if (action === 'add') target.after(clean);
        else words[position].replaceWith(clean);
      } else removeWord(target);
      numberSpellingGroup(targetGroup);
      syncWords(documentCopy);
      if (targetGroup.previousElementSibling?.hasAttribute('data-daily-linked-bank')) {
        delete targetGroup.previousElementSibling.dataset.dkAnswer;
        const entries = [...targetGroup.children].map(row => row.dataset.dailyBankWord).filter(Boolean);
        if (targetGroup.matches('.ov32-kaarten')) entries.sort((a, b) => a.localeCompare(b, 'nl'));
        targetGroup.previousElementSibling.textContent = entries.join(' · ');
      }
      if (targetGroup.matches(spellingSortBank)) {
        const columns = targetGroup.nextElementSibling;
        const lines = '.ov11-lijn,.ov15-lijn,.ov40-lijn';
        const bankSize = targetGroup.querySelectorAll('.daily-sort-word').length;
        if (columns && bankSize && action === 'add') {
          for (const column of columns.children) {
            const existing = column.querySelectorAll(lines);
            if (existing.length && existing.length < bankSize) existing[existing.length - 1].after(existing[existing.length - 1].cloneNode(true));
          }
        }
      }
      documentCopy.querySelectorAll('.ov04-blad').forEach(sheet => {
        const columns = [...sheet.querySelectorAll('.ov04-kolom-lijnen')];
        if (!columns.length || !['basis','kern'].includes(sheet.dataset.niveau)) return;
        const count = sheet.querySelectorAll('.ov04-woord').length;
        const lines = Math.ceil(count / columns.length + 1);
        columns.forEach(column => {
          while (column.children.length < lines && column.lastElementChild) column.append(column.lastElementChild.cloneNode(true));
          while (column.children.length > lines) column.lastElementChild.remove();
        });
      });
      if (state.blocks[index] !== block) return;
      await replaceContent(block,index,documentCopy.body.firstElementChild.outerHTML);
    } catch (error) {
      if(action==='check')return;
      Bundel.notice(error.message || 'Het woord kon niet worden aangepast.');
    } finally {
      frame.remove();
    }
  }

  // Alleen de keuzelijst bekijken, zonder de oefening te vervangen.
  // Eén controle per groep. Een vol woordbankje mag een andere groep niet blokkeren.
  const wordChecks=new WeakMap();
  function checkGroup(block,button,group,test){
    let groups=wordChecks.get(block);
    if(!groups)wordChecks.set(block,groups=new Map());
    if(!groups.has(group)){
      const result=new Promise(resolve=>setTimeout(resolve,100)).then(()=>{
        if(state.blocks.includes(block)&&!answers)return test();
      }).catch(()=>undefined);
      groups.set(group,result);
      result.then(ok=>{if(ok==null)groups.delete(group)});
    }
    groups.get(group).then(ok=>{if(ok===false)DagVoorraad.disable(button)});
  }

  function place(block, index, page) {
    const el = document.createElement('div');
    el.className = 'block';
    el.dataset.block = index;
    const host = document.createElement('div');
    host.className = 'daily-language-body';
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = block.css + '\n:host{display:block;--worksheet-font:Arial;--worksheet-size:14pt}.page-body{padding:0!important}.spelling-shared-result,.page-body{box-sizing:border-box;width:100%;min-width:0;max-width:100%}.ov04-woorden-lijst{gap:6px 12px}.page-body .exercise-intro{min-width:0}';
    shadow.append(style);
    const template = document.createElement('template');
    template.innerHTML = block.html;
    // Dezelfde groepering in het voorbeeld en bij het opnieuw genereren.
    const stagedContent = document.createElement('div');
    stagedContent.append(template.content);
    groupLanguageSet(stagedContent, block.languageConfig?.item.type);
    template.content.append(...stagedContent.childNodes);
    const rewrite = template.content.querySelector('.rewrite-grid .given-word');
    const articleRewrite = rewrite?.textContent.trim().startsWith('een ');
      style.textContent += `
        .daily-sort-word { display:inline-block; white-space:nowrap; }
        .daily-sort-word + .daily-sort-word::before { content:' · '; white-space:pre; }
`;
    if (articleRewrite) {
      style.textContent += `
        .rewrite-grid { grid-template-columns: minmax(0, 1fr) !important; }
        .rewrite-cell { display: grid !important; grid-template-columns: minmax(0, 1fr) !important; gap: 5px; }
        .rewrite-space { width: 100% !important; }
        .rewrite-space img[data-line-copy] { width: 100% !important; display: block; }
      `;
    }
    const spellingInstructions = {
      'g1-tafereel':'Bekijk de prent. Beantwoord elke vraag met een hele zin.',
      'g1-buitenbeentje':'Schrijf het woord op dat niet in de rij past.',
      'g1-code':'Ontcijfer de code. Schrijf het woord op.',
      'g1-bedek':'Lees het woord, bedek het en schrijf het uit je hoofd. Kijk na.',
      'g1-klankzin':'Kies de juiste klank en schrijf het hele woord op.',
      'g1-woordzin':'Kies het woord dat in de zin past. Schrijf het op.',
      'g1-zelfzin':'Schrijf bij elke prent een zin. Gebruik de tweede lijn als je meer plaats nodig hebt.',
      ov10:'Maak samenstellingen met de woorden.',
      ov04:'Schrijf elk woord in de juiste kolom.',
      ov05:'Kies de juiste schrijfwijze.',
      'g1-prenten':'Schrijf het juiste woord onder de afbeelding. Noteer ook het lidwoord.',
      ov18:'Vul de juiste persoonsvorm in bij jij, je of u.',
      ov20:'Verbeter de persoonsvorm en schrijf de zin opnieuw.',
      ov32:'Schrijf de ik-vorm in de verleden tijd.',
      ov38:'Vul de werkwoordsvorm in de gevraagde tijd in.',
      ov45:'Kies de juiste schrijfwijze en schrijf het woord op.',
      ov42:'Verbeter het foute woord en schrijf het op.',
      ov43:'Vul het passende hoorwoord in.',
      ov44:'Zoek de verborgen hoorwoorden en schrijf ze op.',
      ov41:'Kies het ontbrekende woordstuk en schrijf het volledige woord.'
    };
    const sourceItem = block.fullSpellingConfig?.item;
    const instruction = template.content.querySelector('.instruction,.ov04-woorden-titel');
    const steps = [...template.content.querySelectorAll('.ov01-stap-rij')]
      .map(row => row.textContent.trim()).filter(Boolean);
    const brief = block.storyTask || sourceItem && (
      (sourceItem.categorie==='g1-verbinden' && 'Verbind de woorddelen en schrijf de woorden op.') ||
      (sourceItem.categorie==='g2_ov01' && 'Schrijf het juiste woord of meervoud op de lijn.') ||
      (sourceItem.categorie === 'ov11' && sourceItem.niveau === 'basis' && 'Schrijf elk woord bij het juiste woorddeel.') ||
      (sourceItem.categorie === 'ov15' && template.content.querySelector('.ov15-kolommen') && 'Schrijf elk woord in de juiste klankkolom.') ||
      (sourceItem.categorie === 'ov13' && 'Schrijf de zin over met de juiste hoofdletters en leestekens.') ||
      (sourceItem.categorie === 'ov14' && 'Vul de leestekens in en schrijf de zin correct over.') ||
      spellingInstructions[sourceItem.categorie] || steps.at(-1)
    );
    const heading = document.createElement('h3');
    const number = document.createElement('span');
    number.className = 'num';
    number.textContent = index + 1;
    heading.append(number, articleRewrite ? 'Vervang ‘een’ door ‘de’ of ‘het’. Schrijf de hele woordgroep op de lijn.' :
      block.languageConfig?.item.type === 'noun-pictures' && !template.content.querySelector('.daily-required-word-bank')
        ? 'Schrijf bij elke prent het woord met zijn lidwoord op.'
        : brief || instruction?.textContent.trim() || block.languageConfig?.dailyInstruction ||
      (block.task === 'Spelling' ? (sourceItem ? 'Maak de spellingoefening.' : 'Schrijf het meervoud.') : 'Maak de taalopdracht.'));
    instruction?.remove();
    template.content.querySelector('.exercise-heading')?.remove();
    const extraSelector = '.ov01-zin-blok,.ov04-zinnen-blok,.ov08-eigen-blok,.ov11-zin-extra,.ov40-extra,.to-verbind-extra';
    const extras = [...template.content.querySelectorAll(extraSelector)].filter(node =>
      !node.parentElement?.closest(extraSelector) &&
      (node.matches('.ov11-zin-extra,.ov40-extra,.to-verbind-extra') ||
        [...template.content.querySelectorAll(fullWordSelector)].some(word => !node.contains(word))));
    extras.forEach((node, i) => {
      if (block.dailyRemovedExtras?.includes(i)) {
        node.remove();
        return;
      }
      const instruction = node.querySelector('.ov01-stap-rij');
      if (instruction) {
        const label = document.createElement('p');
        label.textContent = instruction.textContent.trim();
        node.prepend(label);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'daily-extra-remove no-print';
      button.textContent = '− Extra opdracht';
      button.title = 'Verwijder deze extra opdracht';
      button.onclick = () => change(() => {
        state.blocks[index] = {...block, dailyRemovedExtras: [...(block.dailyRemovedExtras || []), i]};
      }, index, true);
      node.prepend(button);
    });
    style.textContent += '\n.daily-extra-remove{font:inherit;font-size:12px;padding:2px 6px;margin:0 0 4px auto;display:block}@media print{.daily-extra-remove{display:none!important}}';
    if (sourceItem) template.content.querySelectorAll(
      '.g2-ov01-header,.g2-ov01-voettekst,.ov01-stappen,.ov01-header,.ov01-voettekst,.ov16-regelkaart,.ov32-uitleg,.ov44-richtingen'
    ).forEach(node => node.remove());
    sortKeys(template.content);
    // Bij het wisselen van blad kan de browser een lopende aanvraag afbreken.
    for (const img of template.content.querySelectorAll('img[src^="https://"]')) {
      img.addEventListener('error', () => {
        if (img.isConnected && !img.naturalWidth) img.src = img.src;
      }, {once:true});
    }
    shadow.append(template.content);
    if (block.fullSpellingConfig) {
      const words = fullWords(shadow);
      const parents=[...new Set(words.map(n=>n.parentElement))];
      const groups=words.map(n=>parents.indexOf(n.parentElement)+'/'+n.className);
      style.textContent += `
        .daily-source-item { position:relative; }
        .daily-source-actions { position:absolute; inset:0 0 auto auto; display:flex; opacity:0; pointer-events:none; background:white; z-index:2; }
        .daily-source-item:hover > .daily-source-actions,
        .daily-source-item:focus-within > .daily-source-actions { opacity:1; pointer-events:auto; }
        @media print { .daily-source-actions { display:none!important; } }
      `;
      const control = (label, title, action, position) => {
        const button = document.createElement('button');
        button.textContent = label;
        button.title = title;
        button.className = 'no-print';
        if(action!=='remove'&&!answers){
          const pos=position??words.length-1;
          checkGroup(block,button,groups[pos],()=>editFullSpelling(block,index,'check',pos));
        }
        button.onclick = () => action==='remove' && words.length<=1 ? dropTask(block,index) : editFullSpelling(block, index, action, position);
        return button;
      };
      if (words.length) heading.append(control('+', 'Voeg één bronwoord toe', 'add'));
      else {
        // Een doorlopende tekst of vrije schrijfopdracht vormt één geheel.
        const task=shadow.querySelector('.werkblad');
        if(task){
          task.classList.add('daily-source-item');
          const actions=document.createElement('span');
          actions.className='daily-source-actions no-print';
          actions.append(control('−','Verwijder deze opdracht','remove'));
          task.append(actions);
        }
      }
      words.forEach((word, i) => {
        word.classList.add('daily-source-item');
        const actions = document.createElement('span');
        actions.className = 'daily-source-actions no-print';
        actions.append(control('↻', 'Vernieuw dit bronwoord', 'renew', i));
        actions.append(control('−', 'Verwijder dit bronwoord', 'remove', i));
        const box=word.matches('tr')?word.lastElementChild:word;
        box.style.position='relative';
        box.append(actions);
      });
    }
    if (['eiij', 'auou'].includes(block.spellingConfig?.type)) {
      shadow.querySelectorAll('.ov04-kolom-titel').forEach((heading, i) => {
        heading.prepend(document.createTextNode((i === 0 ? '▲' : '◆') + ' '));
      });
      style.textContent += `
        .ov04-kolom-titel { background:#fff!important; color:#111!important; border-bottom:1px solid #999; }
        .ov04-kolom { border-color:#999!important; }
        .ov04-woord,.ov04-woord * { color:#111!important; }
      `;
    }
    const pictureCards = [...shadow.querySelectorAll('.picture-pair > .picture-card')];
    if (pictureCards.length) {
      const groups = [...shadow.querySelectorAll('.picture-pair')];
      groups[0].append(...pictureCards);
      groups.slice(1).forEach(group => group.remove());
      style.textContent += `
        .picture-pair { gap:10px!important; }
        .picture-card {
          box-sizing:border-box;
          min-width:0;
          padding:9px;
          border:1.5px solid #929292;
          border-radius:9px;
          background:#fff;
        }
        .picture-card img[data-line-copy] { width:100%; object-fit:fill; }
      `;
    }
    if(block.languageConfig?.item.type==='article-word'){
      const groups=[...shadow.querySelectorAll('.article-grid')];
      for(const row of groups.slice(1)){
        groups[0].append(...row.children);
        row.remove();
      }
    }
    // Eén raster per opdracht, ook nadat een woord uit de eerste rij is verwijderd.
    for(const selector of ['.rewrite-grid','.dimin-pair','.alphabet-card-grid']){
      const groups=[...shadow.querySelectorAll(selector)];
      const first=groups[0];
      for(const group of groups.slice(1)){
        const parent=group.parentElement;
        if(!parent||parent.parentElement!==first.parentElement.parentElement||
           group.closest('[data-dk-answer]')||first.closest('[data-dk-answer]'))continue;
        first.append(...group.children);
        group.remove();
        if(parent.matches('.question-block')&&!parent.children.length)parent.remove();
      }
    }
    pairButtons(shadow,block,index);
    shadow.querySelectorAll('[data-question-key="row-100"]').forEach((row,i)=>{
      const remove=document.createElement('button');
      remove.className='no-print';remove.type='button';remove.textContent='−';remove.title='Verwijder deze extra vraag';
      remove.onclick=()=>{
        const doc=new DOMParser().parseFromString(block.html,'text/html');
        doc.querySelectorAll('[data-question-key="row-100"]')[i].remove();
        change(()=>state.blocks[index]={...block,html:doc.body.innerHTML},index,true);
      };
      row.append(remove);
    });
    const selector = questionSelector(block);
    if (selector) {
      const rows = [...shadow.querySelectorAll(selector)];
      const button = (label, title, action, row) => {
        const control = document.createElement('button');
        control.textContent = label;
        control.title = title;
        control.className = 'no-print';
        control.onclick = () => action==='remove' && rows.length===1 ? dropTask(block,index) : editRewrite(block, index, action, row);
        return control;
      };
      const label = selector === '.daily-language-set' ? 'set'
        : block.languageConfig.item.type === 'article-change' ? 'woordgroep'
        : block.languageConfig.item.type.startsWith('punct-') ? 'zin'
        : 'oefening';
      if(rows.length){
        if(!answers)DagVoorraad.probe(block,()=>editRewrite(block,index,'check'));
        const plus=button('+', 'Voeg één ' + label + ' toe', 'add');
        plus.disabled=rows.length>=8;
        heading.append(plus);
      }
      rows.forEach((row, i) => {
        row.append(button('↻', 'Vernieuw deze ' + label, 'renew', i));
        if(!row.querySelector('.rhyme-match'))row.append(button('−', 'Verwijder deze ' + label, 'remove', i));
      });
    }
    const spellingWords = shadow.querySelectorAll('.ov04-woord,.ov08-rooster [data-woord]');
    if (block.spellingConfig && spellingWords.length) {
      const words = [...spellingWords];
      style.textContent += `
        .daily-word { position: relative; }
        .daily-word-actions {
          position: absolute;
          bottom: 100%;
          left: 0;
          display: flex;
          gap: 2px;
          z-index: 5;
          background: white;
          opacity: 0;
          pointer-events: none;
        }
        .daily-word:hover > .daily-word-actions,
        .daily-word:focus-within > .daily-word-actions {
          opacity: 1;
          pointer-events: auto;
        }
      `;
      const control = (label, title, action, indexOfWord) => {
        const button = document.createElement('button');
        button.textContent = label;
        button.title = title;
        button.className = 'no-print';
        button.onclick = () => action==='remove' && words.length<=1 ? dropTask(block,index) : editSpelling(block, index, action, indexOfWord);
        return button;
      };
      if(!answers)DagVoorraad.probe(block,()=>editSpelling(block,index,'check'));
      const plus=control('+', 'Voeg één woord toe', 'add');
      plus.disabled=words.length>=8;
      heading.append(plus);
      words.forEach((word, i) => {
        word.classList.add('daily-word');
        const actions = document.createElement('span');
        actions.className = 'daily-word-actions no-print';
        actions.append(control('↻', 'Vernieuw dit woord', 'renew', i));
        actions.append(control('−', 'Verwijder dit woord', 'remove', i));
        const box=word.matches('tr')?word.lastElementChild:word;
        box.style.position='relative';
        box.append(actions);
      });
    }
    if (shadow.querySelector('.spelling-klankgroepen')) {
      style.textContent += `
        .ov04-kolom-titel {
          box-sizing: border-box;
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
      `;
    }
    style.textContent += `
      .werkblad,.bundel-item-wrap,.to-inhoud {box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;
        margin:0!important;padding:0!important;min-height:0!important;height:auto!important;box-shadow:none!important;border:none!important;background:white!important}
      .werkblad {font-family:Nunito,Arial,sans-serif!important}
      .to-mix-blok {margin:0!important;padding:0!important;border:none!important}
      .ov01-rooster-rij,.ov01-cel,.ov05-rij,.ov03-cel {min-width:0!important;box-sizing:border-box}
      .werkblad img[data-line-copy] {max-width:100%}
      .to-verbind,.to-verbind-woorden {max-width:100%;box-sizing:border-box}
      .to-verbind>div {min-width:0}
      .to-tweekolommen {gap:8px 12px}
      .to-tweekolommen>div {min-width:0;padding:6px;box-sizing:border-box}
      .to-tweekolommen .to-lijn {max-width:100%}
      .to-tweekolommen img[data-line-copy] {max-width:100%}
      .to-klanklijnen>div {flex-wrap:wrap;gap:4px}
      .to-lijn img {display:block;width:100%;max-width:100%}
      .to-bank {padding:6px 8px;margin:6px 0}
      .article-grid {grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:15px 9px}
      :has(>button.no-print):not(.daily-source-actions,.daily-word-actions){position:relative}
      .werkblad .to-prenten:not(.spelling-pdf-rooster)>div {gap:4px;padding-block:6px}
      .to-prenten .to-lijn {overflow:hidden;display:flow-root}
      .to-prenten img[data-trim-line=type7] {margin-block:-8px}
      .to-prenten img[data-trim-line=type6] {margin-block:-7px}
      button.no-print {position:absolute!important;top:-8px!important;right:0!important;left:auto!important;
        background:white;color:#146d66;border:1px solid #aacdc7;border-radius:6px;min-height:0;
        padding:0!important;width:25px;height:25px;z-index:3;opacity:0;pointer-events:none}
      button.no-print:has(~button.no-print){right:26px!important}
      :hover>button.no-print,button.no-print:focus-visible {opacity:1;pointer-events:auto}
      @media print {button.no-print{display:none!important}}
    `;
    style.textContent += `
      .ov08-rooster.ov08-tweekoloms,.ov07-rooster.ov07-tweekoloms {grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))!important}
      .ov08-lijn-cel,.ov07-lijn-cel {min-width:100px}
      /* Ook de lege regel reserveert ruimte voor beide mogelijke lidwoorden. */
      .text-exercise .inline-gap[data-dk-answer] {min-width:94px!important}
      [data-oefenvorm="woordzin"] .to-vraag,[data-oefenvorm="klankzin"] .to-vraag{
        display:grid!important;grid-template-columns:1fr!important;gap:6px;margin-block:10px}
      .day-solution {font-weight:inherit}
      span.day-solution:empty {display:none}
      [data-dk-text]+.day-solution,.day-solution.answer,.day-solution.article-answer {color:#006855!important;font-weight:700}
      .day-solution.answer {font-size:16px;line-height:1.25}
      .day-solution.marked {color:#006855!important}
      .day-solution .marked {color:#006855!important}

      .day-solution img {max-width:100%}
      .day-solution .answer,.day-solution.answer {min-height:0;padding:0;margin:0;color:#006855}
      .day-solution.article-answer {text-align:center}
      .day-solution .match-lines {position:absolute;inset:0;width:100%;height:100%}
      .daily-source-actions button.no-print,.daily-word-actions button.no-print {position:static!important;opacity:1;pointer-events:inherit}
      :host(.day-key) button {display:none!important}
    `;
    el.append(heading, host);
    page.append(el);
    if (volgensBlad(page.querySelector('.block') !== el && el.offsetTop + el.offsetHeight > 1064)) {
      page = makePage();
      page.append(el);
    }
    return page;
  }
  return { choose, place, showKey, sizePictures, reserveKey };
})();
