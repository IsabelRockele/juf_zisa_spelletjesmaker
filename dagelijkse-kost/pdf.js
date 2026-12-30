// Exporteer de al verdeelde pagina's, inclusief de oefeningen in shadow DOM.
export const RekenmixPDF=(()=>{
  const properties=('display position top right bottom left box-sizing width height min-width min-height max-width max-height '+
    'margin padding border border-top border-right border-bottom border-left border-radius border-collapse border-spacing '+
    'background-color background-image background-position background-size background-repeat background-clip box-shadow '+
    'flex flex-direction flex-wrap align-items align-content align-self justify-content justify-items justify-self gap order '+
    'grid-template-columns grid-template-rows grid-auto-flow grid-column grid-row overflow overflow-wrap word-break '+
    'font-family font-size font-weight font-style line-height letter-spacing white-space color text-align text-indent text-transform '+
    'text-decoration text-shadow vertical-align visibility opacity object-fit object-position z-index zoom transform transform-origin '+
    'clip-path float clear writing-mode table-layout list-style').split(' ');
  const ignore='button,script,style,link,.tools,.quickDel,.no-print,.mixDel,.mixControl,.editbar,.meetActies,.wis,.extraOef,.btn-x-kader';
  const dataURL=blob=>new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const assets=new Map();
  function embed(url){
    if(url.startsWith('data:')||url.startsWith('#'))return url;
    if(!assets.has(url))assets.set(url,fetch(url).then(r=>{
      if(!r.ok)throw Error('Een afbeelding of lettertype kon niet worden geladen. Probeer opnieuw.');
      return r.blob();
    }).then(dataURL));
    return assets.get(url);
  }
  async function styles(from,to,pseudo){
    const c=getComputedStyle(from,pseudo);
    if(pseudo){
      if(!c.content.startsWith('"'))return false;
      to.textContent=c.content.slice(1,-1);
    }
    const svg=from.namespaceURI==='http://www.w3.org/2000/svg';
    const props=svg?['display','visibility','color','fill','fill-opacity','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','stroke-opacity','text-anchor','dominant-baseline','font-size','font-weight','font-family','opacity','letter-spacing']:[];
    if(!svg||from.localName==='svg')props.push(...properties);
    for(const key of props){
      let value=c.getPropertyValue(key);
      if(!value)continue;
      if(key==='background-image'&&value.includes('url(')){
        for(const [,url] of value.matchAll(/url\("([^"]+)"\)/g))value=value.replace(url,await embed(url));
      }
      if(svg)value=value.replace(/url\("[^"]*#/g,'url("#');
      to.style.setProperty(key,value);
    }
    return true;
  }
  async function snapshot(page){
    const doc=document.implementation.createHTMLDocument('');
    const font=await embed(new URL('../assets/fonts/Nunito-Variable.ttf',document.baseURI).href);
    async function copy(el){
      if(el.nodeType===3)return doc.createTextNode(el.data);
      if(el.nodeType!==1||el.matches(ignore))return null;
      const svg=el.namespaceURI==='http://www.w3.org/2000/svg';
      if(!svg&&getComputedStyle(el).display==='none')return null;
      const node=el.localName==='canvas'?doc.createElement('img'):doc.importNode(el,false);
      for(const a of [...node.attributes]){
        if(/^on|^srcset$|^loading$/i.test(a.name))node.removeAttribute(a.name);
      }
      if(!svg)node.removeAttribute('style');
      await styles(el,node);if(el.matches('.day-mono .day-title img'))node.style.filter='grayscale(1)';
      if(el.matches('img'))node.src=await embed(el.currentSrc||el.src);
      if(el.matches('canvas'))node.src=el.toDataURL();
      if(el.matches('image')){
        const href=el.href.baseVal;
        if(href)node.setAttribute('href',await embed(new URL(href,document.baseURI).href));
      }
      if(el.matches('input'))node.setAttribute('value',el.value);
      if(el.matches('.page'))Object.assign(node.style,{margin:'0',boxShadow:'none',borderRadius:'0'});
      if(el.matches('.block > h3 .num')){
        const color=getComputedStyle(el).getPropertyValue('--accent');
        Object.assign(node.style,{background:'white',color,border:'1px solid '+color});
      }
      const pseudo=async name=>{
        if(svg||el.matches('.page,img,canvas,input'))return;
        const span=doc.createElement('span');
        if(await styles(el,span,name))node.append(span);
      };
      await pseudo('::before');
      const children=await Promise.all([...((el.shadowRoot||el).childNodes)].map(copy));
      for(const child of children)if(child)node.append(child);
      await pseudo('::after');
      return node;
    }
    const root=await copy(page);
    const html=new XMLSerializer().serializeToString(root);
    const xml='<svg xmlns="http://www.w3.org/2000/svg" width="2382" height="3366" viewBox="0 0 794 1122">'+
      '<foreignObject width="794" height="1122"><div xmlns="http://www.w3.org/1999/xhtml">'+
      '<style>@font-face{font-family:Nunito;src:url('+font+');font-weight:200 1000}</style>'+html+'</div></foreignObject></svg>';
    const img=new Image();
    img.src=await dataURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=2382;canvas.height=3366;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.965));
    canvas.width=canvas.height=0;
    if(!blob)throw Error('Te weinig geheugen voor de PDF.');
    return new Uint8Array(await blob.arrayBuffer());
  }
  let busy=false;
  async function download(mode,zip,printPdf){
    if(busy||$('print').disabled)return;
    const trial=document.documentElement.hasAttribute('data-ontdek');
    if(trial&&mode!=='sheet')return;
    const v=mode==='sheet'?'behoud':await CijferNotatie.vraag(state.blocks.map(b=>b.source?.data),mode==='print');
    if(!v||busy)return;
    if(mode==='print')mode=v==='blad'||v==='behoud'&&!answers?'sheet':'answers';
    CijferNotatie.uitvoer=v;
    busy=true;
    const original=answers,desk=$('desk'),scroll=[desk.scrollLeft,desk.scrollTop];
    const dialog=document.createElement('dialog');
    dialog.setAttribute('role','status');
    dialog.oncancel=e=>e.preventDefault();
    document.body.append(dialog);
    dialog.showModal();
    try{
      await document.fonts.ready;
      if(!window.jspdf)throw Error('PDF-module niet geladen. Vernieuw de pagina.');
      const files=[];
      const title=state.title.replace(/[\\/:*?"<>|]+/g,' ').trim()||'Rekenmix';
      for(const part of mode==='zip'?['sheet','answers']:[mode]){
        answers=part==='answers';
        render();
        $('pages').style.setProperty('zoom','1','important');
        const pages=[...$('pages').children];
        if(trial&&pages.length>3)throw Error('Ontdek laat maximaal 3 pagina’s toe.');
        const label=answers?'Oplossingen':'Werkblad';
        const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
        for(const [i,page] of pages.entries()){
          dialog.textContent=label+' · pagina '+(i+1)+' van '+pages.length;
          await new Promise(resolve=>setTimeout(resolve,10));
          if(i)pdf.addPage();
          pdf.addImage(await snapshot(page),'JPEG',0,0,210,297);
        }
        files.push({name:title+' - '+label+'.pdf',bytes:new Uint8Array(pdf.output('arraybuffer'))});
      }
      const both=files.length===2;
      const blob=both?zip(files):new Blob([files[0].bytes],{type:'application/pdf'});
      if(printPdf) return await printPdf(blob);
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download=both?title+' - Werkblad en oplossingen.zip':files[0].name;
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }finally{
      assets.clear();busy=false;
      $('pages').style.removeProperty('zoom');
      dialog.close();dialog.remove();
      CijferNotatie.uitvoer=null;answers=original;render();desk.scrollTo(...scroll);
    }
  }
  return {download};
})();
