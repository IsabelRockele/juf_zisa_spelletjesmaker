// Maak de PDF lokaal uit de afdrukpagina's. De brontool controleert eerst de toegang.
const loaders = new Map();
function library(name, file) {
  if (window[name]) return Promise.resolve(window[name]);
  if (!loaders.has(name)) loaders.set(name, new Promise((resolve,reject)=>{
    const script = document.createElement('script');
    script.src = '/leesbooster/vendor/' + file;
    script.onload = () => resolve(window[name]);
    script.onerror = () => {
      loaders.delete(name);
      reject(Error('De PDF kon niet laden. Controleer je verbinding en probeer opnieuw.'));
    };
    document.head.append(script);
  }));
  return loaders.get(name);
}

function styles(source) {
  const rules = [];
  for (const sheet of source.styleSheets) {
    let list;
    try { list = sheet.cssRules; } catch { continue; }
    for (const rule of list) {
      if (rule.media?.mediaText === 'print') {
        for (const child of rule.cssRules) if(!child.selectorText?.includes('> :not(.klasposter)')) rules.push(child.cssText);
      } else if (!rule.media && rule.type !== 3) rules.push(rule.cssText);
    }
  }
  return rules.join('\n');
}

export async function downloadPages(nodes, name, margin = 0, valid = () => true) {
  const pages = Array.from(nodes);
  if (!pages.length) throw Error('Maak eerst een werkblad.');
  const source = pages[0].ownerDocument;
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden','true');
  frame.style.cssText='position:fixed;top:0;left:-300vw;width:210mm;height:297mm;pointer-events:none;border:0';
  document.body.append(frame);
  try {
    const doc = frame.contentDocument;
    const style = doc.createElement('style');
    const width = 210 - 2*margin;
    style.textContent = styles(source) + `
      html, body {background:white!important;margin:0!important;padding:0!important;width:${width}mm!important}
      body > .page {width:210mm!important;height:297mm!important;transform:none!important;margin:0!important}
      .editbar,.page-tools,.no-print,.zt-actions,.zt-drawing-output,.zt-relay {display:none!important}
      html body.klasposter-print > iframe, html body > iframe.html2canvas-container {display:block!important}
      .print-area.print-slips {padding:2mm!important}
      body > .printPair, body > .printPage {width:190mm}
      body > .sheet {box-shadow:none!important}
    `;
    doc.head.append(style);
    doc.body.className = 'ontdek-clean-output' + (pages[0].matches('.klasposter') ? ' klasposter-print' : '');
    const copies = pages.map(page => {
      const copy = doc.importNode(page,true);
      copy.querySelectorAll('script,iframe').forEach(el=>el.remove());
      // html2canvas tekent geen outlines. Toon de groene oplossingsringen als rand.
      for (const mark of copy.querySelectorAll('[style*="outline"]')) {
        if (mark.style.outlineStyle === 'solid') {
          mark.style.border = mark.style.outline;
          mark.style.padding = '1mm';
        }
      }
      doc.body.append(copy);
      const canvases = page.querySelectorAll('canvas');
      copy.querySelectorAll('canvas').forEach((el,i)=>el.getContext('2d').drawImage(canvases[i],0,0));
      return copy;
    });
    const [capture, {jsPDF}] = await Promise.all([
      library('html2canvas','html2canvas.min.js'), library('jspdf','jspdf.umd.min.js'),
      Promise.all([...doc.images].map(img=>img.decode())), doc.fonts.ready
    ]);
    const pdf = new jsPDF({unit:'mm',format:'a4',compress:true});
    for (const [i,page] of copies.entries()) {
      if (!valid()) return;
      if (i) pdf.addPage();
      // Bewaar de fysieke schaal van centimeterroosters en puzzelstukken.
      const box = page.getBoundingClientRect();
      if (!box.width || !box.height) throw Error('De pagina is nog niet klaar.');
      const canvas = await capture(page,{width:Math.ceil(box.width),height:Math.ceil(box.height),scale:3,backgroundColor:'#fff',logging:false,useCORS:true});
      const w = Math.min(width,box.width*25.4/96);
      const h = Math.min(297-2*margin,box.height*25.4/96);
      pdf.addImage(canvas,'PNG',margin,margin,w,h,undefined,'FAST');
      if(margin>=7)pdf.setFontSize(8).setTextColor(95).text('Gemaakt met Zisa Tools - www.jufzisa.be',105,294,{align:'center'});
      canvas.width = canvas.height = 0;
    }
    if (valid()) pdf.save(name.replace(/[\\/:*?"<>|]/g,'-')+'.pdf');
  } finally { frame.remove(); }
}

export function report(error) {
  console.error(error);
  alert('Downloaden lukt niet. ' + error.message);
}


export async function qrPdf(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const {jsPDF} = await library('jspdf','jspdf.umd.min.js');
  const pdf = new jsPDF();
  const width = Math.min(180,265*img.width/img.height);
  pdf.addImage(src,'PNG',(210-width)/2,15,width,width*img.height/img.width);
  pdf.save('MAB - QR.pdf');
}