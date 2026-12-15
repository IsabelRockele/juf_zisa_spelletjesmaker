// Een route bestaat uit rechte stukken. Elk vak komt hoogstens één keer voor.
function maakSchatroute(maat, aantal, maxStap, eerste) {
  const start = Math.floor(maat/2)*(maat+1)
  const pad = [start]
  const opdrachten = []
  function zoek(van, vorig) {
    if (opdrachten.length === aantal) return true
    const kanten = vorig === null ? [eerste] : [(vorig+1)%4,(vorig+3)%4]
    const opties = []
    for (const kant of kanten) {
      const vakken = []
      for (let n=1;n<=maxStap;n++) {
        const x = van%maat + [0,1,0,-1][kant]*n
        const y = Math.floor(van/maat) + [-1,0,1,0][kant]*n
        const vak = y*maat+x
        if (x<0 || y<0 || x>=maat || y>=maat || pad.includes(vak)) break
        vakken.push(vak)
        opties.push({kant,vakken:[...vakken]})
      }
    }
    while (opties.length) {
      const [{kant,vakken}] = opties.splice(Math.floor(Math.random()*opties.length),1)
      pad.push(...vakken)
      opdrachten.push({kant,begin:pad.length-1-vakken.length,eind:pad.length-1})
      if (zoek(vakken.at(-1),kant)) return true
      opdrachten.pop()
      pad.length-=vakken.length
    }
    return false
  }
  if (!zoek(start,null)) throw Error('Geen passende route')
  return {pad,opdrachten}
}

function schattenjacht() {
  const bron = 'https://zisa-drukknopprenten.pages.dev/wereldorientatie/'
  const namen = ['noorden','oosten','zuiden','westen']
  const pijlen = ['↑','→','↓','←']
  const eerderAcht = acht.checked
  acht.checked=false
  beeld.innerHTML = `<div id="eiland">
    <img class="zand" src="${bron}schateiland.png" alt="">
    <div id="zandpad" role="group" aria-label="Schateiland">
      <img id="zoeker" alt="Mila" src="${bron}schatzoeker.png">
      <img id="buit" alt="De schat" hidden src="${bron}schatkist.png">
    </div>
  </div>`
  les.innerHTML = `<div id="niveaus" role="group" aria-label="Kies een niveau"></div>
    <div id="schatbrief" role="status" aria-atomic="true">
      <b id="routekop"></b><h3 id="richting"></h3><p id="raad"></p>
    </div>
    <div id="sturen"><div id="schatkompas"></div></div>
    <div id="draaihulp" class="knoppen"></div>
    <div id="gevonden" hidden></div>
    <div class="knoppen" id="spelacties"></div>`
  const stuur=kies('sturen')
  const zand=kies('zandpad')
  const mila=kies('zoeker')
  const kist=kies('buit')
  const raad=kies('raad')
  const draaiHulp=kies('draaihulp')
  const actie=kies('spelacties')
  const richting=kies('richting')
  const kop=kies('routekop')
  const prijs=kies('gevonden')
  prijs.append(kist.cloneNode())
  prijs.firstChild.removeAttribute('id')
  prijs.firstChild.hidden=false
  kies('schatkompas').append(bord)
  bord.setAttribute('aria-describedby','richting')
  let niveau=0, maat, route, index, beurt, fase, noord, startHoek, vakken
  let eerste=0
  const toetsen=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft']
  const knoppen=pijlen.map((p,i)=>{
    const b=knop(stuur,p,()=>loop(i))
    b.setAttribute('aria-label',['Omhoog','Naar rechts','Omlaag','Naar links'][i])
    return b
  })
  const keuzes=['1 · Start','2 · Speurtocht','3 · Draai zelf'].map((naam,i)=>
    knop(kies('niveaus'),naam,()=>nieuw(i)))
  knop(draaiHulp,'↶ Links',()=>draai(-45))
  knop(draaiHulp,'Rechts ↷',()=>draai(45))
  const hint=knop(actie,'Tip',()=>{
    if (fase==='richten') {
      raad.textContent='De rode punt wijst '+['omhoog','naar rechts','omlaag','naar links'][noord]+'. Breng de N daarheen.'
    } else {
      const kant=route.opdrachten[beurt].kant
      knoppen[kant].classList.add('tip')
      raad.textContent='Kijk naar de '+namen[(kant-noord+4)%4][0].toUpperCase()+'. Ga één vakje '+['omhoog','naar rechts','omlaag','naar links'][kant]+'.'
    }
  })
  knop(actie,'Opnieuw',herstart)
  const verder=knop(actie,'Nieuwe route',()=>nieuw(niveau))

  function nieuw(n) {
    niveau=n
    maat=n===0?5:7
    noord=n===2 ? ((noord||0)+1+Math.floor(Math.random()*3))%4 : 0
    startHoek=n===2?45*(1+Math.floor(Math.random()*7)):0
    if(route) eerste=(eerste+1+Math.floor(Math.random()*3))%4
    route=maakSchatroute(maat,[3,5,7][n],n===0?2:3,eerste)
    keuzes.forEach((b,i)=>b.setAttribute('aria-pressed',i===niveau))
    zand.style.setProperty('--maat',maat)
    zand.replaceChildren(mila,kist)
    vakken=Array.from({length:maat*maat},(_,i)=>{
      const vak=knop(zand,'',()=>{
        if(fase!=='lopen') return
        const van=route.pad[index]
        const dx=i%maat-van%maat
        const dy=Math.floor(i/maat)-Math.floor(van/maat)
        if(Math.abs(dx)+Math.abs(dy)!==1) {
          raad.textContent='Eén stap per keer. Tik op een vakje naast Mila, boven haar of onder haar.'
          return
        }
        loop(dx===1?1:dx===-1?3:dy===1?2:0)
      })
      vak.tabIndex=-1
      vak.setAttribute('aria-label','Rij '+(Math.floor(i/maat)+1)+', vak '+(i%maat+1))
      return vak
    })
    herstart()
  }
  function herstart() {
    index=beurt=0
    fase=niveau===2?'richten':'lopen'
    kaartNoord=noord*90
    hoek=startHoek
    cancelAnimationFrame(frame)
    frame=naald=snelheid=0
    bord.inert=fase!=='richten'
    stuur.hidden=false
    prijs.hidden=true
    hint.hidden=false
    draaiHulp.hidden=fase!=='richten'
    knoppen.forEach(b=>{b.disabled=fase!=='lopen';b.classList.remove('tip')})
    vakken.forEach(b=>{b.className='';b.textContent='';b.disabled=fase!=='lopen'})
    mila.hidden=false
    kist.hidden=true
    plaats(mila)
    draai(0)
    if(fase==='richten') {
      kop.textContent='Maak je kompas klaar'
      richting.textContent='Draai het kompas tot de N bij de rode punt staat.'
      raad.textContent='Sleep het kompas of gebruik de draaiknoppen.'
    } else opdracht('Help Mila! Tik op een pijl of op het volgende vakje.')
  }
  function controle() {
    if(fase!=='richten'||hoek!==0) return
    fase='lopen'
    bord.inert=true
    draaiHulp.hidden=true
    knoppen.concat(vakken).forEach(b=>b.disabled=false)
    opdracht('Goed gedraaid! Tik op een pijl of op het volgende vakje.')
  }
  function plaats(stuk) {
    const vak=route.pad[index]
    stuk.style.left=(vak%maat)*100/maat+'%'
    stuk.style.top=Math.floor(vak/maat)*100/maat+'%'
  }
  function opdracht(tekst) {
    const {kant,begin,eind}=route.opdrachten[beurt]
    const aantal=eind-begin
    kop.textContent='Opdracht '+(beurt+1)+' van '+route.opdrachten.length+'  ·  Stappen '+(index-begin)+' / '+aantal
    richting.textContent='Ga '+aantal+(aantal===1?' stap':' stappen')+' naar het '+namen[(kant-noord+4)%4]+'.'
    raad.textContent=tekst
  }
  function loop(kant) {
    if(fase!=='lopen') return
    const doel=route.opdrachten[beurt]
    if(kant!==doel.kant) {
      raad.textContent='Dat is het '+namen[(kant-noord+4)%4]+'. Kijk nog eens op je kompas.'
      return
    }
    knoppen[kant].classList.remove('tip')
    const vorig=vakken[route.pad[index]]
    vorig.textContent=pijlen[kant]
    vorig.className='spoor'
    index++
    plaats(mila)
    if(index<doel.eind) {
      opdracht(doel.eind-index===1?'Nog één stap!':'Nog '+(doel.eind-index)+' stappen!')
      return
    }
    beurt++
    if(beurt<route.opdrachten.length) {
      opdracht('Goed zo! Nu ga je een andere kant op.')
      return
    }
    fase='klaar'
    vakken.forEach(b=>b.disabled=true)
    plaats(kist)
    mila.hidden=stuur.hidden=hint.hidden=true
    kist.hidden=prijs.hidden=false
    kop.textContent='Alle opdrachten gelukt!'
    richting.textContent='Je hebt de schat gevonden!'
    raad.textContent='Kijk naar het spoor. Welke kant moet Mila op om terug te gaan?'
    verder.focus({preventScroll:true})
  }
  function toets(e) {
    const i=toetsen.indexOf(e.key)
    if(i<0 || fase!=='lopen' || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if(!e.repeat) loop(i)
  }
  document.addEventListener('keydown',toets)
  bord.addEventListener('stand',controle)
  afsluiten=()=>{
    document.removeEventListener('keydown',toets)
    bord.removeEventListener('stand',controle)
    kies('tip').before(bord)
    bord.setAttribute('aria-describedby','tip')
    acht.checked=eerderAcht
    cancelAnimationFrame(frame)
    frame=naald=snelheid=kaartNoord=0
    sleep=null
  }
  nieuw(0)
  if (matchMedia('(max-width:850px)').matches) {
    document.querySelector('main').scrollIntoView({block:'start'})
  }
}
