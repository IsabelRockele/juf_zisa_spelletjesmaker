(() => {
'use strict';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const art=(id)=>{
 const ns='mb'+id
 const colors=[['#ffef89','#ffbf37','#b87015'],['#b0e988','#59b969','#287344'],['#b1d9ff','#66a7e6','#366ba6'],['#ffad94','#ed6c58','#b73833'],['#72cdf6','#2686c4','#145581'],['#ffe2a6','#ecb061','#bc773f']]
 const grad=i=>'url(#'+ns+i+')'
 const defs='<defs><filter id="'+ns+'s" x="-35%" y="-35%" width="180%" height="190%"><feDropShadow dx="0" dy="5" stdDeviation="3" flood-color="#714629" flood-opacity=".20"/></filter>'+colors.map(([a,b,c],i)=>'<linearGradient id="'+ns+i+'" x1="0" x2=".6" y1="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".64" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')+'</defs>'
 const rect=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 const group=(t,v)=>'<g transform="'+t+'">'+v+'</g>'
 const cube=(x,y,l,i)=>group('translate('+x+' '+y+') scale('+l/16+')','<path d="M1 3 6 0H20L16 4H1" fill="'+colors[i][0]+'"/><path d="M16 4 20 0V15L16 19Z" fill="'+colors[i][2]+'"/>'+rect(0,3,16,16,2,grad(i))+'<path d="M2 5H14" stroke="white" opacity=".55"/>')
 const rod=(x,y,s)=>group('translate('+x+' '+y+') scale('+s+')',repeat(10,i=>cube(i*16.3,0,16,1)))
 const plate=group('translate(45 15) skewY(-6)',repeat(10,j=>repeat(10,i=>cube(i*10,j*9.8+12,9.85,2))))
 const bead=(x,y,r,i)=>'<circle cx="'+x+'" cy="'+(y+2)+'" r="'+r+'" fill="'+colors[i][2]+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+grad(i)+'"/><ellipse cx="'+(x-r*.24)+'" cy="'+(y-r*.48)+'" rx="'+r*.42+'" ry="'+r*.21+'" fill="white" opacity=".43"/>'
 const board=rect(31,35,194,88,13,'#b67b45')+rect(31,29,194,89,13,grad(5))+repeat(10,i=>{let x=54+37*(i%5),y=i<5?53:92;return rect(x-17,y-18,34,36,5,'#fff8e6')+(i===9?'':bead(x,y-1,13,4))})
 const sign=id==='plus'||id==='teacher'?'+':'−'
 const signInk=id==='plus'?'#308865':'#bc5573'
 let draw
 if(id==='20')draw=group('rotate(-6 130 90)',board)+repeat(5,i=>bead(109+i*27,143-i*2,11,3))
 if(id==='100')draw=group('rotate(-9 130 90)',rod(40,38,1.05)+rod(40,65,1.05)+rod(40,92,1.05)+repeat(4,i=>cube(100+i*29,122,22,0)))
 if(id==='1000')draw=plate+group('translate(171 123) rotate(-90)',rod(0,0,.68)+rod(0,20,.68))+repeat(4,i=>cube(133+i*23,133,18,0))
 if(id==='plus'||id==='min')draw=group('rotate(-8 130 90)',rect(80,24,100,103,23,'#ae7542')+rect(80,17,100,103,23,grad(5))+rect(86,23,88,89,19,'#ffefcd')+'<text x="130" y="95" text-anchor="middle" fill="'+signInk+'" font-family="Arial" font-size="82" font-weight="bold">'+sign+'</text>')+rod(49,135,.67)+repeat(3,i=>cube(165+i*18,133,16,0))
 if(id==='teacher')draw=group('rotate(-4 130 90)',rect(34,24,192,122,12,grad(5))+rect(43,32,174,102,6,'#28645a')+'<text x="130" y="93" fill="white" font-size="38" font-family="Fredoka,sans-serif" text-anchor="middle">9 + 5 =</text>'+rect(140,126,37,7,3,'white'))+repeat(3,i=>bead(60+i*26,144,12,i===2?3:4))
 if(id==='child')draw=group('rotate(-9 130 90)',rect(61,22,134,139,9,'#469c94')+rect(66,19,126,135,9,'#fffdf9')+repeat(6,i=>rect(83,51+i*16,85,2,1,'#a8c9ec'))+repeat(6,i=>rect(57,36+i*19,18,6,3,'#3f6985')))+group('translate(213 27) rotate(29)',rect(0,0,20,114,4,grad(0))+rect(0,0,20,15,4,grad(3))+rect(0,15,20,9,1,'#afc7dc')+'<path d="M0 113H20L10 135Z" fill="#edc693"/><path d="M6 127H14L10 135Z" fill="#294461"/>')
 return '<svg viewBox="0 0 260 180" aria-hidden="true">'+defs+'<ellipse cx="130" cy="155" rx="90" ry="7" fill="#895731" opacity=".08"/><g filter="url(#'+ns+'s)">'+draw+'</g><g fill="#e7aa3e"><path d="M24 49Q32 48 32 37Q33 48 41 49Q33 50 32 61Q31 50 24 49"/><path d="M219 110Q226 109 226 101Q227 109 234 110Q227 111 226 120Q225 111 219 110"/></g></svg>'
}

// Versier alleen de bestaande keuzeknoppen. Hun links en handlers blijven op hun plaats.
function tegel(el,id,naam,kleur) {
  if (!el) return
  el.classList.add('mab-tegel')
  el.style.setProperty('--tegel',kleur)
  el.innerHTML='<span class="mab-art">'+art(id)+'</span><span class="mab-naam">'+naam+'<span aria-hidden="true">→</span></span>'
}

document.addEventListener('DOMContentLoaded',()=>{
  const q=s=>document.querySelector(s)
  const thuis=q('#stap1'), groot=q('#start-screen'), klein=q('#keuzescherm')
  const modus=thuis?'menu':groot?'duizend':klein?'twintig':'honderd'
  document.body.dataset.mab=modus
  const badge=q('.zt-edition')
  function kop(host,terug,titel) {
    const balk=document.createElement('div')
    balk.className='mab-kop'
    if(terug) balk.append(terug)
    if(badge) balk.append(badge.closest('.mab-kop')?badge.cloneNode(true):badge)
    balk.append(titel)
    host.prepend(balk)
  }
  if(thuis){
    kop(thuis,q('#stap1 .menu-btn'),'MAB en schema')
    kop(q('#stap2'),q('#stap2 .menu-btn'),'MAB en schema')
    q('#stap1 h1').textContent='Waarmee wil je oefenen?'
    const keuzes=thuis.querySelectorAll('.choice-btn')
    tegel(keuzes[0],'20','Tot 20 met brug','#ffedc1')
    tegel(keuzes[1],'100','Tot 100','#dcf2e8')
    tegel(keuzes[2],'1000','Tot 1000','#e3e7fc')
  }else if(groot){
    kop(groot,q('.btn-terug'),'MAB en schema')
    q('#start-screen-container h1').textContent='Oefenen tot 1000'
  }else if(klein){
    tegel(q('#samen'),'teacher','Samen met juf','#dbf1e8')
    tegel(q('#alleen'),'child','Alleen','#ffebc5')
  }else if(q('.content-wrapper') && q('body > h1')){
    kop(document.body,q('#sidebar .terug'),q('body > h1'))
  }
  if(thuis||groot){
    tegel(q('.choice-btn.plus,#btn-start-plus'),'plus','Optellen','#def2e9')
    tegel(q('.choice-btn.min,#btn-start-min'),'min','Aftrekken','#fbe3e7')
  }
})

// Gebruik dezelfde leerlinglink en QR-bibliotheek voor de schermkaart, PNG en PDF.
if(document.querySelector('#qr-box,#mab-qr-box')){
  async function png(url){
    const bron=document.createElement('div')
    new QRCode(bron,{text:url,width:1000,height:1000,correctLevel:QRCode.CorrectLevel.M})
    const kaart=document.createElement('canvas')
    kaart.width=2240
    kaart.height=1460
    const c=kaart.getContext('2d')
    c.fillStyle='white'
    c.fillRect(0,0,2240,1460)
    c.fillStyle='#e3f5ef'
    c.strokeStyle='#639b95'
    c.lineWidth=7
    c.beginPath()
    c.roundRect(6,6,2228,1448,90)
    c.fill()
    c.stroke()
    c.fillStyle='white'
    c.beginPath()
    c.roundRect(1000,120,1220,1220,65)
    c.fill()
    c.drawImage(bron.querySelector('canvas'),1110,230)
    const prent=new Image()
    prent.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art('100').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="780" height="540" '))
    await prent.decode()
    c.drawImage(prent,110,100)
    c.textAlign='center'
    c.fillStyle='#163f50'
    c.font='bold 102px Arial'
    c.fillText('Rekenen met',500,750)
    c.fillText('MAB',500,865)
    c.font='72px Arial'
    c.fillText('Scan de code en',500,1020)
    c.fillText('kies je oefening.',500,1110)
    c.font='bold 58px Arial'
    c.fillStyle='#366b65'
    c.fillText('Zisa Tools',500,1320)
    return kaart.toDataURL('image/png')
  }
  async function toon(box,download,url){
    const qr=box.querySelector('canvas')
    download.href=qr.toDataURL('image/png')
    try {
      const src=await png(url)
      if(!box.contains(qr)) return
      const img=new Image()
      img.alt='Rekenen met MAB. Scan de code en kies je oefening.'
      img.className='mab-kaart'
      img.src=src
      box.replaceChildren(img)
      download.href=src
    }catch(error){console.warn('QR-kaart',error)}
  }
  window.mabKaart={png,toon}
}
})()
