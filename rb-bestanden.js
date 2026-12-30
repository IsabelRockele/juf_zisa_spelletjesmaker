// ZIP zonder extra compressie. De PDF's bevatten al gecomprimeerde beelden.
function zip(files){
  const table=Uint32Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
    return n;
  });
  const data=[],directory=[];
  let offset=0,size=0;
  const now=new Date();
  const day=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  const time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  for(const file of files){
    const name=new TextEncoder().encode(file.name),bytes=file.bytes;
    let crc=-1;
    for(const byte of bytes)crc=(crc>>>8)^table[(crc^byte)&255];
    const header=new DataView(new ArrayBuffer(30));
    header.setUint32(0,0x04034b50,true);
    header.setUint16(4,20,true);
    header.setUint16(6,0x800,true);
    header.setUint16(10,time,true);
    header.setUint16(12,day,true);
    header.setUint32(14,~crc,true);
    header.setUint32(18,bytes.length,true);
    header.setUint32(22,bytes.length,true);
    header.setUint16(26,name.length,true);
    const entry=new DataView(new ArrayBuffer(46));
    entry.setUint32(0,0x02014b50,true);
    entry.setUint16(4,20,true);
    new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4));
    entry.setUint32(42,offset,true);
    directory.push(entry,name);
    data.push(header,name,bytes);
    offset+=30+name.length+bytes.length;
    size+=46+name.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);
  end.setUint16(10,files.length,true);
  end.setUint32(12,size,true);
  end.setUint32(16,offset,true);
  return new Blob([...data,...directory,end],{type:'application/zip'});
}

// Print de PDF zelf. Dit houdt de bladindeling en de voettekst gelijk aan de download.
export async function printPdf(blob) {
  const url = URL.createObjectURL(blob);
  const frame = document.createElement('iframe');
  frame.title = 'PDF afdrukken';
  frame.style.cssText = 'position:fixed;left:-200vw;top:0;width:800px;height:1100px;border:0;pointer-events:none';
  const cleanup = () => { frame.remove(); URL.revokeObjectURL(url); };
  try {
    await new Promise((resolve,reject) => {
      const timeout = setTimeout(() => reject(Error('Open de gedownloade PDF om af te drukken.')),20000);
      frame.onload = () => { clearTimeout(timeout); resolve(); };
      frame.src = url;
      document.body.append(frame);
    });
    frame.contentWindow.print();
  } finally { setTimeout(cleanup,120000); }
}

export function setup(header,sheet,key,edition,tool) {
  if (edition === 'ontdek' || !key || typeof window.zisaBladPdf !== 'function') return;
  const make = document.createElement.bind(document);
  const group = make('div');
  group.className = 'zt-actions';
  const dialog = make('dialog');
  dialog.className = 'zt-menu';
  const title = make('h2');
  title.textContent = 'Wat wil je downloaden?';
  dialog.setAttribute('aria-label',title.textContent);
  dialog.append(title);
  function button(parent,text,handler) {
    const b = make('button');
    b.type = 'button';
    b.textContent = text;
    b.onclick = handler;
    parent.append(b);
    return b;
  }
  const toets=()=>tool==='rekenbundel'&&window.RBToets?.actief()&&typeof window.RBToets?.correctieblad==='function';
  const download = button(group,'Downloaden', () => {
    if(correctie){
      if(toets())archive.before(correctie);
      else correctie.remove();
      correctie.disabled=key.disabled;
      worksheet.textContent=toets()?'Toets (PDF)':'Werkblad (PDF)';
      archive.textContent=toets()?'Toets + oplossingen + correctieblad (ZIP)':'Werkblad + oplossingen (ZIP)';
    }
    dialog.showModal();
  });
  download.setAttribute('aria-haspopup','dialog');
  const nativePrint = tool === 'taalsystematiek' && document.getElementById('print');
  const print = button(group,'Afdrukken',() => nativePrint ? nativePrint.click() : run(false));
  print.className = 'zt-print';
  const worksheet = button(dialog,'Werkblad (PDF)',() => {
    dialog.close();
    if (tool === 'sudoku' && /oplossing/i.test(sheet.textContent)) run('sheet');
    else sheet.click();
  });
  const answers = button(dialog,'Oplossingen (PDF)',() => {dialog.close(); key.click();});
  const correctie=tool==='rekenbundel'?button(dialog,'Correctieblad met puntenverdeling (PDF)',()=>{
    dialog.close();
    try{
      const a=make('a');
      a.href=URL.createObjectURL(window.RBToets.correctieblad());
      a.download='Correctieblad.pdf';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }catch(error){alert(error.message)}
  }):null;
  const archive = button(dialog,'Werkblad + oplossingen (ZIP)',() => {dialog.close(); run(true);});
  const png = document.getElementById('downloadPngBtn');
  if (png) {
    const image=button(dialog,'Afbeelding (PNG)',()=>{dialog.close();png.click();});
    conceal(png);
    const sync=()=>{image.disabled=png.disabled;image.hidden=!png.getClientRects().length;update();};
    follow([png],sync);
    sync();
  }
  button(dialog,'Sluiten',() => dialog.close());
  document.body.append(dialog);
  header.append(group);
  const busy = make('dialog');
  busy.className = 'zt-menu';
  busy.oncancel = e => e.preventDefault();
  busy.setAttribute('aria-label','PDF maken');
  document.body.append(busy);
  function update(){
    worksheet.disabled = sheet.disabled;
    answers.disabled = key.disabled;
    archive.disabled = sheet.disabled || key.disabled;
    download.disabled = sheet.disabled && key.disabled && (!png || png.disabled || !png.getClientRects().length);
    print.disabled = nativePrint ? nativePrint.disabled : sheet.disabled;
  }
  const observer = new MutationObserver(update);
  for (const source of [sheet,key,nativePrint].filter(Boolean)) {
    observer.observe(source,{attributes:true,attributeFilter:['disabled']});
    source.classList.add('zt-original');
  }
  update();
  return true;
  async function run(mode){
    if (busy.open || sheet.disabled || (mode === true && key.disabled)) return;
    const v=mode==='sheet'?'behoud':await CijferNotatie.vraag(window.rbBlokken?.()||[],mode===false);
    if(!v)return;
    busy.textContent = 'Werkblad voorbereiden…';
    busy.showModal();
    try {
      const rubric=mode===true&&toets()?window.RBToets.correctieblad():null;
      const showing = [...document.querySelectorAll('#toonOplossing,#toggleSolutionBtn,#oplossingBtn,#btn-toggle-oplossingen,#btnToggleSolutions,#toggleSolutionsBtn')]
        .some(b=>b.getAttribute('aria-pressed')==='true' || /verberg|toon werkblad/i.test(b.textContent));
      const pdf = await window.zisaBladPdf(mode === false && (v==="behoud"?(showing || /oplossing/i.test(sheet.textContent)):v!=="blad"),v);
      if (!pdf) throw Error('Maak eerst een werkblad met oefeningen.');
      if (mode === false) {
        busy.textContent = 'Afdrukvoorbeeld openen…';
        await printPdf(pdf);
        return;
      }
      let file = pdf;
      if (mode === true) {
        busy.textContent = 'Oplossingen voorbereiden…';
        const second = await window.zisaBladPdf(true,v);
        if (!second) throw Error('De oplossingen konden niet worden gemaakt.');
        const files=[{name:rubric?'Toets.pdf':'Werkblad.pdf',bytes:new Uint8Array(await pdf.arrayBuffer())},
                    {name:'Oplossingen.pdf',bytes:new Uint8Array(await second.arrayBuffer())}];
        if(rubric)files.push({name:'Correctieblad.pdf',bytes:new Uint8Array(await rubric.arrayBuffer())});
        file=zip(files);
      }
      const a = make('a');
      a.href = URL.createObjectURL(file);
      a.download = rubric?'Bewerkingen - toets, oplossingen en correctieblad.zip':mode === true ? tool+' - Werkblad en oplossingen.zip' : 'Werkblad.pdf';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally { busy.close(); }
  }
}
// Eén paar knoppen per werkplek. De bronknoppen blijven de validatie,
// keuze van de inhoud, accountcontrole en Ontdek-reservering uitvoeren.
const make = tag => document.createElement(tag);
function action(label, click) {
  const button = make('button');
  button.type = 'button';
  button.textContent = label;
  button.onclick = click;
  return button;
}

function choose(print, items, note='') {
  if (!items.length) return;
  if (items.length === 1 && !note) return items[0].run();
  const menu = make('dialog');
  menu.className = 'zt-menu zt-output-menu';
  const title = make('h2');
  title.textContent = print ? 'Wat wil je afdrukken?' : 'Wat wil je downloaden?';
  menu.setAttribute('aria-label',title.textContent);
  menu.append(title);
  if (note) {
    const hint = make('p');
    hint.textContent = note;
    menu.append(hint);
  }
  for (const item of items) {
    const option = action(item.label, () => { menu.close(); item.run(); });
    option.disabled = item.disabled;
    if(item.pro)option.classList.add('zt-pro-only');
    menu.append(option);
  }
  menu.append(action('Sluiten', () => menu.close()));
  menu.onclose = () => menu.remove();
  document.body.append(menu);
  menu.showModal();
}

// Alleen tijdens een gekozen afdrukopdracht de nieuw aangemaakte PDF
// naar de browser sturen. Verander nooit jsPDF zelf of een bestaande PDF.
let pending;
function startPrint(source) {
  pending?.cancel();
  const context = source?.ownerDocument.defaultView || window;
  const events = context.jspdf?.jsPDF?.API?.events;
  if (!events) return alert('De PDF-module is nog niet geladen. Probeer het opnieuw.');
  const attachLegacy = event => request.attach(event.detail);
  const request = {
    cancel() {
      clearTimeout(timer);
      document.removeEventListener('zisa-legacy-pdf',attachLegacy);
      document.removeEventListener('click',cancelOnNextAction,true);
      const index = events.indexOf(listener);
      if (index >= 0) events.splice(index,1);
      if (pending === request) pending = null;
    },
    attach(doc) {
      if (!doc?.save || pending !== request) return;
      const save = doc.save;
      doc.save = function(name,options) {
        this.save = save;
        if (pending !== request) return save.call(this,name,options);
        request.cancel();
        const job = printPdf(this.output('blob')).catch(error=>alert(error.message));
        return options?.returnPromise ? job : this;
      };
    }
  };
  // Bij afgebroken validatie of een aanmeldscherm mag de volgende
  // download nooit per ongeluk een afdruk worden.
  const cancelOnNextAction = e => {
    if (e.isTrusted && e.target.closest('button,a,input,select')) request.cancel();
  };
  const listener = ['initialized',function(){ request.attach(this); }];
  const timer = setTimeout(()=>request.cancel(),120000);
  pending = request;
  events.push(listener);
  document.addEventListener('zisa-legacy-pdf',attachLegacy,{once:true});
  document.addEventListener('click',cancelOnNextAction,true);
  if(source)source.click();
}

function pair(host,items,options={}) {
  const group = make('div');
  group.className='zt-actions zt-pair';
  const download=action('Downloaden',()=>choose(false,items(false),options.note));
  const print=action('Afdrukken',()=>choose(true,items(true)));
  print.className='zt-print';
  if(options.lock) {
    print.classList.add('zt-pro-only');
    print.title='Rechtstreeks afdrukken is beschikbaar in Pro';
  }
  group.append(download,print);
  host.append(group);
  function refresh() {
    const files=items(false),paper=items(true);
    group.hidden=!files.length && !paper.length;
    download.disabled=files.every(item=>item.disabled);
    print.hidden=!paper.length;
    print.disabled=paper.every(item=>item.disabled);
  }
  refresh();
  return refresh;
}

function follow(sources, refresh) {
  const observer = new MutationObserver(refresh);
  const resize = new ResizeObserver(refresh);
  for (const source of sources) {
    resize.observe(source);
    for(let node=source;node;node=node.parentElement)
      observer.observe(node,{attributeFilter:['class','style','disabled','hidden']});
  }
  observer.observe(document.head,{childList:true});
  window.addEventListener('load',refresh,{once:true});
  document.addEventListener('DOMContentLoaded',refresh,{once:true});
}

function conceal(source) {
  source.classList.add('zt-relay');
  source.setAttribute('aria-hidden','true');
  source.tabIndex=-1;
}

export function shortcuts(host, selectors = '#downloadPdfBtn,#downloadPdfOplBtn,#downloadSolutionsPdfBtn,#downloadSolutionPdfBtn,#solutionPdfBtn,#downloadOplossingPdfBtn,#downloadPngBtn,#werkblad-download-pdf,#werkblad-download-png', options={}) {
  const sources = [...document.querySelectorAll(selectors)].filter(e=>options.local || (!host.contains(e) && !e.closest('dialog,.modal,#werkblad-modal,#werkbladModal,[role=dialog]')));
  if (!sources.length) return;
  const native=options.print;
  const answer=document.getElementById('antwoordDownloadBtn');
  const answerText=answer?.textContent;
  function route(b,print) {
    pending?.cancel();
    if (answer && b.id==='downloadAntwoordBtn') {
      answer.textContent=print?'Antwoordblad afdrukken':answerText;
      answer.dataset.ztPrint=String(print);
      b.click();
      return;
    }
    if(print)startPrint(b);
    else b.click();
  }
  if(answer && sources.some(b=>b.id==='downloadAntwoordBtn')) {
    answer.addEventListener('click',()=>{
      if(answer.dataset.ztPrint!=='true')return;
      answer.dataset.ztPrint='false';
      startPrint();
    },true);
  }
  sources.forEach(conceal);
  if(native)conceal(native);
  const visible = b => b.isConnected && b.getClientRects().length && getComputedStyle(b).visibility!=='hidden';
  const items = print => {
    const list = sources.filter(visible);
    if (!list.length) return [];
    if(print && native && visible(native)) return [{run:()=>native.click(),disabled:native.disabled}];
    if(answer)list.sort((a,b)=>Number(a.id==='downloadAntwoordBtn')-Number(b.id==='downloadAntwoordBtn'));
    return list.filter(b=>!print || !/png|svg/i.test(b.id)).map(b=>{
      const label = ({downloadAntwoordBtn:'Antwoordblad (PDF)',downloadSolutions:'Oplossingen (PDF)',
        downloadPdf:'Werkblad (PDF)'})[b.id] || (b.id==='downloadPdfBtn' && answer?'Werkblad (PDF)':'') || (b.innerText.trim() || b.title || 'PDF').replace(/^[↓⬇️📄🔑🖨\s]+/u,'');
      return { label: print ? label.replace(/\s*\(PDF\)|\s+als pdf|^PDF\s+/ig,'') : label,
        pro:b.matches('.ontdek-pro-slot,.ontdek-pro-lock,[data-pro-locked="true"]') && !/\bpro\b/i.test(label),
        disabled:b.disabled,run:()=>route(b,print) };
    });
  };
  const refresh=pair(host,items,options);
  if(location.pathname.startsWith('/ontdek/') && !options.lock){
    host.lastElementChild.querySelector('.zt-print').title='Afdrukken telt als een PDF-download in Ontdek';
  }
  follow(native?[...sources,native]:sources,refresh);
}

// Geef de uitvoerkeuze alleen door aan de knop die dit menu opent.
// De oorspronkelijke knop voert de toegangscontrole en teller uit.
function browserPair(host,sources,labels,combined=false) {
  sources.forEach(conceal);
  function open(source, mode) {
    if(source.id==='mab-qr-print' && mode==='pdf'){
      const png=document.getElementById('mab-qr-download');
      if(!png?.href)return alert('Maak eerst een QR-code.');
      import('/zisa-pagina-pdf.js').then(m=>m.qrPdf(png.href)).catch(error=>alert(error.message));
      return;
    }
    source.dataset.uitvoer=mode;
    try { source.click(); } finally { delete source.dataset.uitvoer; }
  }
  const refresh=pair(host,printing=>{
    const list=sources.map((b,i)=>({
      label:labels[i], disabled:b.disabled,
      run:()=>open(b,printing?'print':'pdf')
    }));
    const png=document.getElementById('mab-qr-download');
    if(!printing && sources[0].id==='mab-qr-print' && png){
      png.style.display='none';
      list.push({label:'QR-code (PNG)',run:()=>png.click()});
    }
    if(combined && !printing) list.push({
      label:'Werkblad + oplossingen (PDF)',disabled:sources.some(b=>b.disabled),
      run:()=>open(sources[0],'samen')
    });
    return list;
  });
  follow(sources,refresh);
}

export function special(tool,edition,header) {
  const $=s=>document.querySelector(s);
  const trial=edition==='ontdek';
  if(tool==='tekenwereld')watchDrawings();
  if(tool==='reken_en_kleur' && header && $('#coloring-frame')) {
    const frame=$('#coloring-frame');
    const attach=()=>{
      const doc=frame.contentDocument;
      const pdf=doc?.getElementById('downloadPdf'),print=doc?.getElementById('print');
      if(!pdf || !print || pdf.hidden)return;
      const host=make('div');
      host.className='zt-coloring-actions';
      header.querySelector('.zt-coloring-actions')?.remove();
      header.append(host);
      const sync=pair(host,paper=>[{
        disabled:pdf.disabled || (paper && print.disabled),
        run:()=>paper ? (trial ? startPrint(pdf) : print.click()) : pdf.click()
      }]);
      pdf.hidden=print.hidden=true;
      pdf.style.display=print.style.display='none';
      follow([pdf,print],sync);
    };
    frame.addEventListener('load',attach);
    if(frame.contentDocument?.readyState==='complete')attach();
  }
  if(tool==='geldrekenen' && location.pathname.includes('/winkeltje/'))watchShop();
  const modal=$('#werkblad-header') || $('#werkblad-knoppen');
  if (modal && $('#werkblad-download-pdf')) {
    shortcuts(modal,'#werkblad-download-pdf,#werkblad-download-png',{local:true});
  }
  if(tool==='rekenweg' && header)shortcuts(header,'#downloadPngBtn,#downloadPdfBtn',{local:true});
  if(tool==='harten' && $('#preview-modal .modal-header') && $('#download-pdf-btn'))shortcuts($('#preview-modal .modal-header'),'#download-pdf-btn',{local:true});
  if(tool==='leesbundels' && header && $('#downloadPdf')) {
    shortcuts(header,'#downloadPdf,#downloadSolutions',{local:true,print:$('#printPdf'),lock:trial});
  }
  if(tool==='leesbooster' && $('#downloadPdf')) {
    $('#downloadPdf').textContent='Downloaden';
    if($('#printPdf'))$('#printPdf').textContent='Afdrukken';
    if(trial)$('#printPdf')?.classList.add('zt-pro-only');
    for(const id of ['downloadPdf2','printPdf2']) $('#'+id)?.classList.add('zt-duplicate');
  }
  if(tool==='meetkundebundelmaker' && header && $('#printSolutions')) {
    browserPair(header,[$('#print'),$('#printSolutions')],['Werkblad',trial?'Oplossingen · Pro':'Oplossingen'],!trial && !location.pathname.startsWith('/ontdek/'));
  }
  if(tool==='blokkenbouwsels' && $('.download-btn')) {
    const source=$('.download-btn');
    const print=action('Afdrukken',()=>{
      if(trial) return (window.openOntdekProInfo || alert)('Rechtstreeks afdrukken is beschikbaar in Pro. In Ontdek kun je de leerling-PDF downloaden binnen je limiet.');
      const choices=[...document.querySelectorAll('#blokken-download button')].slice(0,2);
      choose(true,choices.map(b=>({label:b.textContent,run:()=>startPrint(b)})));
    });
    print.className='zt-print'+(trial?' zt-pro-only':'');

    source.after(print);
    const sync=()=>{print.disabled=source.disabled;};
    follow([source],sync);
    sync();
  }
  if(tool==='geldrekenen' && !location.pathname.includes('/winkeltje/')) {
    const print=$('.print-btn'), pdf=$('.download-btn');
    if(trial) print?.classList.add('zt-pro-only');
    else if(print && pdf && $('#werkblad')) {
      // De doorlopende HTML-preview kent de pagina-einden en herhaalde titels niet.
      print.onclick=()=>startPrint(pdf);
    }
  }
  if(tool==='reken-doolhof-generator') {
    const pdf=$('.btn-dl-all'), png=$('.btn-dl-png'),print=$('.btn-pdf');
    if(pdf && print) {
      pdf.textContent='Werkblad (PDF)';
      print.textContent='Afdrukken';
      if(trial) print.classList.add('zt-pro-only');
      if(png) {

        // Beide exportknoppen houden hun eigen limieten en controles.
        const host=$('#bundel-bar');
        if(!trial && typeof window.rekenspellenPdf==='function'){
          [pdf,png,print].forEach(conceal);
          let busy=false;
          async function run(mode,printing){
            if(busy)return;
            busy=true;
            refresh();
            try{
              const files=[];
              for(const answers of mode==='zip'?[false,true]:[mode==='answers']){
                const doc=await window.rekenspellenPdf(answers);
                if(!doc)return;
                if(printing)return await printPdf(doc.output('blob'));
                const name=answers?'Oplossingen.pdf':'Werkblad.pdf';
                if(mode!=='zip')return doc.save(name);
                files.push({name,bytes:new Uint8Array(doc.output('arraybuffer'))});
              }
              const link=make('a');
              link.href=URL.createObjectURL(zip(files));
              link.download='Rekenspellen - Werkblad en oplossingen.zip';
              link.click();
              setTimeout(()=>URL.revokeObjectURL(link.href),60000);
            }catch(error){
              console.error(error);
              alert('Het bestand kon niet worden verwerkt. Probeer opnieuw.');
            }finally{
              busy=false;
              refresh();
            }
          }
          const refresh=pair(host,printing=>{
            const choice=(label,mode)=>({label,disabled:busy||pdf.disabled,run:()=>run(mode,printing)});
            return [
              choice(printing?'Werkblad':'Werkblad (PDF)','sheet'),
              choice(printing?'Oplossingen':'Oplossingen (PDF)','answers'),
              ...printing?[]:[choice('Werkblad + oplossingen (ZIP)','zip'),
                {label:'Werkblad (PNG)',disabled:busy||png.disabled,run:()=>png.click()}]
            ];
          });
          follow([pdf,png,print],refresh);
        }else shortcuts(host,'.btn-dl-all,.btn-dl-png',{local:true,print,lock:trial});
      }
    }
  }
  if(tool==='rekenmix' && trial && $('#print')) {
    const source=$('#print');
    source.textContent='Downloaden';
    const print=action('Afdrukken',()=>window.zisaPrintMix?.());
    print.title='Afdrukken telt als een PDF-download in Ontdek';
    print.className='zt-print';

    source.after(print);
    const sync=()=>{print.disabled=source.disabled || !window.zisaPrintMix;};
    window.addEventListener('zisa-mix-ready',sync,{once:true});
    follow([source],sync);
    window.addEventListener('load',sync,{once:true});
    sync();
  }
  if(tool==='weerbord' && $('#open-print')) {
    const src=$('#open-print');
    const group=make('div');
    group.className='zt-actions zt-pair';
    const download=action('Downloaden');
    const print=action('Afdrukken');
    print.className='zt-print';
    src.before(group);
    group.append(download,print);
    src.hidden=true;
    const sync=()=>{download.disabled=print.disabled=src.disabled;};
    follow([src],sync);
    sync();
    const dialog=$('#print-dialog');
    dialog.classList.add('zt-output-menu');
    const title=$('#print-title');
    for (const b of [download,print]) b.onclick=()=>{
      dialog.dataset.uitvoer=b===download?'pdf':'print';
      title.textContent=b===download?'Wat wil je downloaden?':'Wat wil je afdrukken?';
      src.click();
    };
  }
  if(tool==='pentomino_studio_volledige_tool' && $('#maker .printButtons')) {
    const host=make('div');
    host.className='zt-pentomino screenOnly';
    $('#maker').prepend(host);
    browserPair(host,[...document.querySelectorAll('#maker .printButtons button')],['Alles','Bouwkaarten + oplossingen','Alleen puzzelstukken','Alleen oplossing']);
  }
  if(['zisa-lezen','zisa-spelen','keuze-hulpschema'].includes(tool)) {
    const src=$('#mab-qr-print,#print,#printQr');
    if(src){
      const host=make('div');
      src.before(host);
      browserPair(host,[src],[tool==='keuze-hulpschema'?'QR-code':'Klasposter']);
    }
  }
}

// Tempotoetsen bewaart zijn gecombineerde PDF. Alleen op nieuwe exemplaren
// worden leerling- en antwoordpagina's gescheiden. Het bewerkbare ontwerp blijft intact.
export async function toetsKeuze(bestand, bladen, maakToets, print) {
  async function part(answers) {
    const {doc} = await maakToets();
    for(let i=doc.internal.getNumberOfPages();i>0;i--) {
      if ((i<=bladen) === answers) doc.deletePage(i);
    }
    return doc;
  }
  if(print) return printPdf((await part(false)).output('blob'));
  const menu = document.createElement('dialog');
  menu.className='zt-menu';
  menu.setAttribute('aria-label','Wat wil je downloaden?');
  menu.innerHTML='<h2>Wat wil je downloaden?</h2><form method="dialog"><button value="blad">Werkblad (PDF)</button><button value="sleutel">Oplossingen (PDF)</button><button value="zip">Werkblad + oplossingen (ZIP)</button><button value="alles">Samen in één PDF</button><button value="">Sluiten</button></form>';
  document.body.append(menu);
  await new Promise(resolve=>{menu.onclose=resolve;menu.showModal();});
  menu.remove();
  const choice=menu.returnValue;
  if (!choice) return;
  if(choice==='alles') return bestand.doc.save(bestand.naam);
  const title=bestand.naam.replace(/\.pdf$/i,'');
  const files=[];
  for(const answer of choice==='zip'?[false,true]:[choice==='sleutel']) {
    const pdf=await part(answer);
    const name=title+(answer?' - oplossingen.pdf':' - werkblad.pdf');
    if(choice!=='zip')return pdf.save(name);
    files.push({name,bytes:new Uint8Array(pdf.output('arraybuffer'))});
  }
  const link=document.createElement('a');
  link.href=URL.createObjectURL(zip(files));
  link.download=title+'.zip';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}

// In het winkeltje ontstaan de productkaartjes en de QR-poster pas in de
// laatste stap. Houd de twee verschillende opdrachten apart herkenbaar.
function watchShop() {
  const update=()=>{
    for (const source of document.querySelectorAll('#downloadPDF:not(.zt-relay),#downloadStart:not(.zt-relay)')) {
      const host=make('div');
      host.className='zt-shop-output';
      const heading=make('strong');
      heading.textContent=source.id==='downloadStart'?'QR-poster voor de klas':'Productkaartjes';
      host.append(heading);
      source.before(host);
      shortcuts(host,'#'+source.id,{local:true});
    }
  };
  new MutationObserver(update).observe(document.body,{childList:true,subtree:true});
  update();
}

// Tekenwereld maakt een afzonderlijk afdrukvenster met de gekozen figuren.
// Gebruik steeds diezelfde selectie, ook als het venster als PDF wordt bewaard.
function watchDrawings() {
  const update=()=>{
    for(const src of document.querySelectorAll('button:not(.zt-relay):not(.zt-pair button)')){
      if(src.closest('dialog'))continue;
      const label=src.textContent.trim();
      if(!/^(Print selectie|Print deze wereld|Print dit tekenblad|Klas-QR afdrukken|Print$)/i.test(label))continue;
      const host=make('div');
      host.className='zt-drawing-output';
      if(label!=='Print'){
        const caption=make('strong');
        caption.textContent=label.replace(/^Print /,'').replace(/ afdrukken$/,'');
        host.append(caption);
      }
      src.before(host);
      browserPair(host,[src],['Als PDF bewaren']);
      const observer=new MutationObserver(()=>{
        const text=src.textContent.trim();
        const caption=host.querySelector('strong');
        if(caption)caption.textContent=text.replace(/^Print /,'').replace(/ afdrukken$/,'');
      });
      observer.observe(src,{subtree:true,characterData:true,childList:true});
    }
    for(const host of document.querySelectorAll('.zt-drawing-output')) {
      if(!host.nextElementSibling?.classList.contains('zt-relay'))host.remove();
    }
  };
  new MutationObserver(update).observe(document.body,{childList:true,subtree:true});
  update();
}
