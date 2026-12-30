import {printPdf} from '../zisa-bestanden.js';
document.addEventListener('click',async e=>{
 if(!e.target.closest('.zt-print')||document.documentElement.hasAttribute('data-ontdek')||!state.blocks.some(b=>CijferNotatie.relevant(b.source?.data)))return;
 e.preventDefault();e.stopImmediatePropagation();
 try{await RekenmixPDF.download('print',null,printPdf)}catch(err){alert(err.message)}
},true);
import { RekenmixPDF } from './pdf.js?v=cij-notatie1';
(()=>{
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
  const menu=$('downloadMenu');
  $('print').onclick=()=>menu.showModal();
  for(const button of menu.querySelectorAll('[data-file]')){
    button.onclick=async()=>{
      menu.close();
      try{await RekenmixPDF.download(button.dataset.file,zip)}
      catch(e){console.error(e);alert('Download mislukt. '+e.message+' Je bundel is bewaard in dit venster.')}
    };
  }
})();
