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
  const download = button(group,'Downloaden', () => dialog.showModal());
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
  const archive = button(dialog,'Werkblad + oplossingen (ZIP)',() => {dialog.close(); run(true);});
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
    download.disabled = sheet.disabled && key.disabled;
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
    busy.textContent = 'Werkblad voorbereiden…';
    busy.showModal();
    try {
      const showing = [...document.querySelectorAll('#toonOplossing,#toggleSolutionBtn,#oplossingBtn,#btn-toggle-oplossingen,#btnToggleSolutions,#toggleSolutionsBtn')]
        .some(b=>b.getAttribute('aria-pressed')==='true' || /verberg|toon werkblad/i.test(b.textContent));
      const pdf = await window.zisaBladPdf(mode === false && (showing || /oplossing/i.test(sheet.textContent)));
      if (!pdf) throw Error('Maak eerst een werkblad met oefeningen.');
      if (mode === false) {
        busy.textContent = 'Afdrukvoorbeeld openen…';
        await printPdf(pdf);
        return;
      }
      let file = pdf;
      if (mode === true) {
        busy.textContent = 'Oplossingen voorbereiden…';
        const second = await window.zisaBladPdf(true);
        if (!second) throw Error('De oplossingen konden niet worden gemaakt.');
        file = zip([{name:'Werkblad.pdf',bytes:new Uint8Array(await pdf.arrayBuffer())},
                    {name:'Oplossingen.pdf',bytes:new Uint8Array(await second.arrayBuffer())}]);
      }
      const a = make('a');
      a.href = URL.createObjectURL(file);
      a.download = mode === true ? tool+' - Werkblad en oplossingen.zip' : 'Werkblad.pdf';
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
// Bij wisselende werkmodussen alleen de beschikbare, bestaande acties aanbieden.
// Deze blijven zelf de selectie, limieten en eventuele aanmelding afhandelen.
export function shortcuts(host, selectors = '#downloadPdfBtn,#downloadPdfOplBtn,#downloadSolutionsPdfBtn,#downloadSolutionPdfBtn,#solutionPdfBtn,#downloadOplossingPdfBtn,#downloadPngBtn,#werkblad-download-pdf,#werkblad-download-png') {
  const sources = [...document.querySelectorAll(selectors)].filter(e=>!host.contains(e) && !e.closest('dialog,.modal,#werkblad-modal,#werkbladModal,[role=dialog]'));
  if (!sources.length) return;
  const group = document.createElement('div');
  group.className='zt-actions';
  const trigger = document.createElement('button');
  trigger.textContent='Downloaden';
  trigger.type='button';
  group.append(trigger);
  host.append(group);
  for(const source of sources) {
    source.classList.add('zt-relay');
    source.setAttribute('aria-hidden','true');
    source.tabIndex=-1;
  }
  const available = () => sources.filter(b=>b.isConnected && b.getClientRects().length && getComputedStyle(b).visibility!=='hidden');
  function refresh() {
    const list = available();
    group.hidden = !list.length;
    trigger.disabled = list.every(b=>b.disabled);
  }
  trigger.onclick = () => {
    const list = available();
    if (list.length === 1) return list[0].click();
    const menu=document.createElement('dialog');
    menu.className='zt-menu';
    menu.setAttribute('aria-label','Wat wil je downloaden?');
    menu.innerHTML='<h2>Wat wil je downloaden?</h2>';
    for (const source of [...list,null]) {
      const b=document.createElement('button');
      b.type='button';
      b.textContent = source ? source.innerText.trim() || source.title || 'PDF' : 'Sluiten';
      b.disabled = !!source?.disabled;
      b.onclick = () => { menu.close(); source?.click(); };
      menu.append(b);
    }
    document.body.append(menu);
    menu.onclose=()=>menu.remove();
    menu.showModal();
  };
  const observer = new MutationObserver(refresh);
  observer.observe(document.head,{childList:true});
  window.addEventListener("load",refresh,{once:true});
  for (const source of sources) {
    for(let node=source;node;node=node.parentElement)
      observer.observe(node,{attributeFilter:['class','style','disabled','hidden']});
  }
  refresh();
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
