const beeld = kies('beeld')
const les = kies('les')
const nav = document.querySelector('nav')
const volgende = kies('volgende')
const lessen = [
  ['De delen','Wat zit er op een kompas?',delen],
  ['De aarde','Waarom wijst de naald naar het noorden?',aarde],
  ['De magneet','Wat doet een magneet?',magneet],
  ['Zelf doen','Hoe gebruik ik een kompas?',gebruik],
  ['Op stap','Wat ligt er om je heen?',dorp],
  ['De quiz','Wat weet je al?',quiz],
  ['Schattenjacht','Vind de schat!',schattenjacht]
]
let afsluiten = () => {}
function knop(ouder,tekst,actie) {
  const b = document.createElement('button')
  b.textContent = tekst
  b.onclick = actie
  ouder.append(b)
  return b
}
function toon(n) {
  afsluiten()
  afsluiten = () => {}
  Array.from(nav.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
  kies('titel').textContent = lessen[n][1]
  beeld.hidden = n===3
  kies('oefenen').hidden = n!==3
  kies('opties').hidden = true
  beeld.replaceChildren()
  les.replaceChildren()
  volgende.hidden = n>=5
  volgende.textContent = ['Ontdek de aarde','Probeer de magneet','Ga zelf aan de slag','Ga op stap','Speel de quiz'][n] + ' →'
  volgende.onclick = () => {
    toon(n+1)
    nav.scrollIntoView({block:'start'})
    nav.children[n+1].focus({preventScroll:true})
  }
  lessen[n][2]()
}
const wijzer = '<canvas id="schijf" width="1200" height="1200" aria-hidden="true"></canvas>'
function delen() {
  const onderdelen = [
    ['De naald','De naald is een kleine magneet. Ze kan vanzelf draaien.',50,50,12,56],
    ['De rode punt','De rode punt wijst naar het magnetische noorden. Zoek de N van noord.',50,34,11,24],
    ['De blauwe punt','De blauwe punt wijst naar het zuiden. Dat is precies de andere kant.',50,66,11,24],
    ['De windroos','De ster en de letters tonen de windstreken. N is noord, O is oost, Z is zuid en W is west.',50,50,74,74],
    ['De rand','Bij dit zakkompas zitten de letters vast. Draai het hele kompas aan de gouden rand. De naald kan vrij bewegen.',50,50,95,95],
    ['Het draaipunt','Op het knopje in het midden draait de naald. Kijk hoe de twee punten rond dat knopje bewegen.',50,50,12,12]
  ]
  beeld.innerHTML = '<div class="model">'+wijzer+'<div id="licht"></div></div><strong id="naam"></strong>'
  les.innerHTML = '<p>Met een kompas zoek je de weg. Tik op een deel of kies een knop.</p><div class="keuzes" id="delen"></div><p class="proef" role="status" id="uitleg"></p>'
  const schijf = kies('schijf')
  const licht = kies('licht')
  const lijst = kies('delen')
  let animatie
  function kiesDeel(i) {
    const [naam,tekst,x,y,w,h] = onderdelen[i]
    kies('naam').textContent = naam
    kies('uitleg').textContent = tekst
    Array.from(lijst.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    licht.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
    cancelAnimationFrame(animatie)
    const begin = performance.now()
    function toonDeel(tijd) {
      const t = Math.min(1,(tijd-begin)/1800)
      const draaiing = stil.matches ? 0 : Math.sin(t*Math.PI*2)*(1-t)
      tekenKompas(schijf,i===4?draaiing*85:0,i===5?draaiing*50:0,false)
      if (!stil.matches && t<1 && (i===4 || i===5)) animatie=requestAnimationFrame(toonDeel)
    }
    toonDeel(begin)
  }
  onderdelen.forEach(([naam],i)=>knop(lijst,naam,()=>kiesDeel(i)))
  schijf.onclick = e => {
    const x = e.offsetX/schijf.clientWidth*100-50
    const y = e.offsetY/schijf.clientHeight*100-50
    const r = Math.hypot(x,y)
    kiesDeel(r<6?5:r>39?4:Math.abs(x)<6 && r<27?(r<12?0:y<0?1:2):3)
  }
  afsluiten = ()=>cancelAnimationFrame(animatie)
  kiesDeel(0)
}

function aarde() {
  beeld.innerHTML = `<div class="ruimte">
    <strong>Noord</strong>
    <svg viewBox="-250 -220 500 440" role="img" aria-label="Veldlijnen rond de aarde met een bewegende naald">
      <g id="lijnen"></g>
      <g id="mini"><circle r="31" fill="#fffdf0" stroke="#f8c451" stroke-width="4"/>
        <path d="M0 -27 L8 0 H-8 Z" fill="#e22b32"/><path d="M0 27 L8 0 H-8 Z" fill="#21558d"/>
        <circle r="4" fill="#173748"/></g>
    </svg>
    <span aria-hidden="true">🌍</span><strong>Zuid</strong>
  </div>`
  // Vereenvoudigd dipoolveld in zijaanzicht. De naald ligt langs de raaklijn.
  const punt = (r,t) => [r*Math.cos(t)**3,-r*Math.cos(t)**2*Math.sin(t)]
  for (const r of [140,182,226]) {
    const pad = Array.from({length:161},(_,i)=>punt(r,(i/160-.5)*Math.PI).join(',')).join(' ')
    for(const kant of [1,-1]) kies('lijnen').insertAdjacentHTML('beforeend',
      '<polyline transform="scale('+kant+' 1)" points="'+pad+'"/>')
  }
  les.innerHTML = `<p>De aarde werkt als een grote magneet. Rond de aarde werkt een kracht die je niet ziet. Dat noemen we het <b>magnetisch veld</b>.</p>
    <p>De lijnen helpen je om dat veld te zien. De naald is ook een magneet. Ze draait mee met de richting van het veld.</p>
    <div class="proef"><b>Volg de rode punt.</b><p>Schuif de naald langs de lijn. Zie je hoe ze kantelt?</p>
    <input id="reis" aria-label="Verplaats de naald langs de aarde" type="range" min="-40" max="40" value="0">
    <div class="knoppen" id="veld"></div></div>
    <p>In een kompas dat je plat houdt, draait de naald alleen opzij. De rode punt zoekt het magnetische noorden.</p>`
  const reis = kies('reis')
  function zet(graden) {
    const t = graden*Math.PI/180
    const [x,y] = punt(182,t)
    const [dx,dy] = punt(182,t+.001)
    kies('mini').setAttribute('transform','translate('+x+' '+y+') rotate('+(Math.atan2(dy-y,dx-x)*180/Math.PI+90)+')')
    reis.value = graden
  }
  let id
  function start() {
    cancelAnimationFrame(id)
    const begin = performance.now()
    function stap(t) {
      const f = Math.min(1,Math.max(0,(t-begin)/5500))
      zet(-40*Math.cos(Math.PI*f))
      if (f<1) id=requestAnimationFrame(stap)
    }
    id=requestAnimationFrame(stap)
  }
  reis.oninput = () => {cancelAnimationFrame(id);zet(+reis.value)}
  knop(kies('veld'),'Laat bewegen',start)
  knop(kies('veld'),'Pauze',()=>cancelAnimationFrame(id))
  afsluiten = ()=>cancelAnimationFrame(id)
  zet(0)
  if(!stil.matches) start()
}

function magneet() {
  beeld.innerHTML = `<strong class="noord">↑ Noorden</strong>
    <div class="tafel">${wijzer}<button id="staaf" aria-label="Sleep de magneet naar links of rechts"><span>Z</span><span>N</span></button></div>
    <div class="knoppen" id="proefknoppen"></div>`
  les.innerHTML = `<p>Wat denk je? Blijft de rode punt naar het noorden wijzen als de magneet dichtbij komt?</p>
    <p><b>Sleep de magneet naar het kompas.</b> Kijk naar de rode punt. Draai dan de magneet om.</p>
    <p class="proef" id="resultaat" role="status"></p>
    <p>De magneet heeft ook een eigen veld. Dichtbij voelt de naald dat veld sterker. Haal de magneet weg. Waar wijst de rode punt nu naartoe?</p>`
  const staaf = kies('staaf')
  const tafel = staaf.parentElement
  const rij = kies('proefknoppen')
  const schijf = kies('schijf')
  let afstand=1, kant=1, stand=0, doel=0, vaart=0, id, tijd, greep
  function stap(nu) {
    const dt = Math.max(0,Math.min(.032,(nu-tijd)/1000))
    tijd=nu
    vaart += ((doel-stand)*100-vaart*13)*dt
    stand += vaart*dt
    if(stil.matches || (Math.abs(doel-stand)<.05 && Math.abs(vaart)<.3)) {
      stand=doel
      vaart=0
      id=0
    } else id=requestAnimationFrame(stap)
    tekenKompas(schijf,0,stand,false)
  }
  function plaats(d) {
    afstand=Math.min(1,Math.max(0,d))
    staaf.style.left=(51+28*afstand)+'%'
    staaf.style.flexDirection=kant===1?'row':'row-reverse'
    // De horizontale invloed neemt af met de afstand tot de magneet.
    doel=kant*Math.atan(5*((1-afstand)/(1+afstand))**2)*180/Math.PI
    const tekst = Math.abs(doel)<2 ? 'De magneet is ver weg. De rode punt zoekt weer het noorden.'
      : kant===1 ? 'De rode punt draait naar de blauwe kant van de magneet. De magneet trekt de rode punt aan.'
      : 'De rode kant en de rode punt stoten elkaar af. De naald draait de andere kant op.'
    if(kies('resultaat').textContent!==tekst) kies('resultaat').textContent=tekst
    if(!id) {
      tijd=performance.now()
      stap(tijd)
    }
  }
  staaf.onpointerdown = e=>{
    if(greep) return
    greep={x:e.clientX,d:afstand,id:e.pointerId}
    staaf.setPointerCapture(e.pointerId)
  }
  staaf.onpointermove = e=>{
    if(greep?.id===e.pointerId) plaats(greep.d+(e.clientX-greep.x)/(.28*tafel.clientWidth))
  }
  staaf.onlostpointercapture=()=>greep=null
  staaf.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      plaats(afstand+(e.key==='ArrowLeft'?-.1:.1))
    }
  }
  function keer() { kant*=-1;plaats(afstand) }
  staaf.onclick=e=>{if(!e.detail) keer()}
  knop(rij,'Dichterbij',()=>plaats(0))
  knop(rij,'Draai om',keer)
  knop(rij,'Weg',()=>plaats(1))
  afsluiten=()=>cancelAnimationFrame(id)
  plaats(1)
}

function gebruik() {
  const vak = kies('oefenen')
  const knoppen = vak.querySelector('.knoppen')
  const stappen = [
    ['Leg het kompas plat.','Leg het op een vlakke tafel. Hou magneten en ijzer uit de buurt.','Leg plat'],
    ['Wacht even.','Kijk naar de rode punt. Wacht tot de naald stil is.','De naald staat stil'],
    ['Draai het hele kompas.','Breng de N tot bij de rode punt. De letters draaien mee. De naald zoekt steeds het noorden.','Lees de windstreken'],
    ['Kijk om je heen.','Kijk naar het noorden. Rechts van jou ligt het oosten. Achter jou ligt het zuiden. Links ligt het westen.','Nog eens']
  ]
  let stap=0
  let timer
  function laatZien() {
    clearTimeout(timer)
    const [naam,tekst,actie]=stappen[stap]
    vak.classList.toggle('schuin',stap===0)
    bord.inert=stap!==2
    knoppen.hidden=stap!==2
    kies('opties').hidden=stap!==3
    kies('tip').textContent=['Zo staat het kompas schuin.','Kijk naar de naald.','Draai het kompas of gebruik de pijltjes.','N = noord · O = oost · Z = zuid · W = west'][stap]
    les.innerHTML='<progress max="4" value="'+(stap+1)+'" aria-label="Stap"></progress><b>Stap '+(stap+1)+' van 4</b><h3>'+naam+'</h3><p>'+tekst+'</p><p id="melding" role="status"></p>'
    const verder=knop(les,actie,()=>{stap=(stap+1)%4;laatZien()})
    if(stap===0) {
      hoek=90
      draai(0)
    }
    if(stap===1) {
      verder.disabled=true
      naald=stil.matches?0:38
      teken()
      if (!stil.matches) {
        vorigeTijd=performance.now()
        frame=requestAnimationFrame(beweeg)
      }
      function wacht() {
        if(frame) timer=setTimeout(wacht,80)
        else {
          verder.disabled=false
          kies('melding').textContent='De rode punt wijst naar het noorden.'
        }
      }
      timer=setTimeout(wacht,450)
    }
    if(stap===2) {
      verder.disabled=true

    }
  }
  function controle() {
    if(stap!==2) return
    les.querySelector('button').disabled=hoek!==0
    kies('melding').textContent=hoek===0?'Gelukt! De N staat bij de rode punt.':'Draai nog wat verder tot de N bovenaan staat.'
  }
  bord.addEventListener('stand',controle)
  afsluiten=()=>{
    clearTimeout(timer)
    bord.removeEventListener('stand',controle)
    cancelAnimationFrame(frame)
    frame=naald=snelheid=0
  }
  laatZien()
}

function dorp() {
  // De vier plekken staan steeds in beeldvolgorde boven, rechts, onder, links.
  const routes = [
    ['dorp','In het dorp',['de kerk','de boom','het huis','de vijver'],0,90,1],
    ['strand','Aan zee',['de vuurtoren','de zeilboot','het strandhuisje','de parasol'],270,315,3],
    ['bergen','In de bergen',['de bergtop','de berghut','het meer','de den'],90,180,2],
    ['winter','In de sneeuw',['de sneeuwman','de ijsvijver','de slee','de kerstboom'],180,270,0]
  ]
  const richtingen=['noorden','oosten','zuiden','westen']
  beeld.innerHTML='<div class="dorp"><div class="landschap"><img alt=""></div></div>'
  const kaart=beeld.firstElementChild
  const landschap=kaart.firstElementChild
  const prent=landschap.firstElementChild
  kaart.append(bord)
  bord.setAttribute('aria-describedby','draaitip')
  const eerderAcht=acht.checked
  acht.checked=false
  let zelf=false
  let bezig=false
  function uitgelijnd() {
    if(!bezig || hoek!==0) return
    bezig=false
    bord.inert=true
    plekken.forEach(p=>p.disabled=false)
    kies('draaitip').textContent='Goed zo! Nu staat de N bij de rode punt.'
    kies('draaiknoppen').hidden=true
    kies('zoekvraag').hidden=false
  }
  bord.addEventListener('stand',uitgelijnd)
  afsluiten=()=>{
    bord.removeEventListener('stand',uitgelijnd)
    bord.setAttribute('aria-describedby','tip')
    kies('tip').before(bord)
    kaartNoord=0
    bord.style.removeProperty('left')
    bord.style.removeProperty('top')
    acht.checked=eerderAcht
    cancelAnimationFrame(frame)
    frame=naald=snelheid=0
    sleep=null
  }
  let beurt=0
  const plekken=richtingen.map((_,i)=>{
    const b=knop(landschap,'',()=>{
      const naam=routes[beurt][2][i]
      const richting=richtingen[(i+4-kaartNoord/90)%4]
      const doel=richtingen[routes[beurt][5]]
      const goed=richting===doel
      plekken.forEach(p=>p.removeAttribute('aria-pressed'))
      b.setAttribute('aria-pressed',String(goed))
      kies('antwoord').textContent=(goed?'Juist! ':'Kijk nog eens. ')+naam[0].toUpperCase()+naam.slice(1)+' ligt ten '+richting+' van jou.'+(goed?'':' Zoek de letter '+doel[0].toUpperCase()+'.')
      if(goed) {
        kies('verder').hidden=false
        plekken.forEach(p=>p.disabled=true)
      }
    })
    const label=document.createElement('span')

    b.append(label)
    b.className='plek plek'+i
    return b
  })
  function vraag() {
    bezig=zelf
    plekken.forEach(p=>{p.disabled=zelf;p.removeAttribute('aria-pressed')})
    const [bestand,titel,namen,noord,start,doel]=routes[beurt]
    const richting=richtingen[doel]
    prent.src='https://zisa-drukknopprenten.pages.dev/wereldorientatie/kompas-'+bestand+'.png'
    prent.alt=titel+' met '+namen.join(', ')
    landschap.dataset.gebied=bestand
    plekken.forEach((p,i)=>p.firstElementChild.textContent=namen[i])
    kaartNoord=zelf?noord:0
    bord.style.left=beurt===0?'33%':'34%'
    bord.style.top=beurt===0?'31.5%':'34%'
    les.innerHTML=`<label><input id="zelfdraaien" type="checkbox"> Eerst zelf het kompas draaien</label>
      <p>Je staat bij het kompas. Je kijkt naar het ${richtingen[(4-kaartNoord/90)%4]}.</p>
      <div class="proef"><b>${titel} · ${beurt+1} van 4</b>
        <p id="draaitip" role="status" hidden>Draai het kompas tot de N bij de rode punt staat. Of gebruik de knoppen.</p>
        <div id="draaiknoppen" class="knoppen" hidden></div>
        <p id="zoekvraag" aria-live="polite">Wat ligt ten <b>${richting}</b> van jou? Tik op de tekening.</p>
        <p id="antwoord" role="status"></p>
      </div><p>N = noord · O = oost<br>Z = zuid · W = west</p>`
    kies('zelfdraaien').checked=zelf
    kies('zelfdraaien').onchange=e=>{zelf=e.target.checked;vraag();kies('zelfdraaien').focus({preventScroll:true})}
    kies('draaitip').hidden=!zelf
    kies('zoekvraag').hidden=zelf
    const rij=kies('draaiknoppen')
    rij.hidden=!zelf
    knop(rij,'↶ Links',()=>draai(-45))
    knop(rij,'Rechts ↷',()=>draai(45))
    bord.inert=!zelf
    hoek=zelf?start:0
    draai(0)
    const verder=knop(les,beurt===3?'Speel opnieuw':'Volgend landschap →',()=>{beurt=(beurt+1)%4;vraag()})
    verder.id='verder'
    verder.hidden=true
  }
  vraag()
}

function quiz() {
  const vragen=[
    ['Waar wijst de rode punt naartoe als er geen magneet in de buurt is?',['Het zuiden','Het noorden','Het oosten'],1,'De rode punt zoekt het magnetische noorden. De blauwe punt wijst naar het zuiden.','🧭'],
    ['Waarom draait de naald vanzelf?',['De wind blaast erop.','Er zit een motor in.','De naald is een magneet.'],2,'De aarde werkt als een magneet. Haar magnetisch veld laat de naald draaien.','🌍'],
    ['Je kompas ligt naast een magneet. Wat doe je eerst?',['Ik leg de magneet ver weg.','Ik schud het kompas.','Ik draai het kompas om.'],0,'Een magneet dichtbij kan de naald de verkeerde kant op laten wijzen.','🧲'],
    ['Hoe hou je een kompas?',['Op zijn kant','Plat en stil','Ondersteboven'],1,'Als het kompas plat ligt, kan de naald vrij draaien. Wacht tot ze stil is.','🖐️'],
    ['Welke letter draai je naar de rode punt?',['W','Z','N'],2,'De N van noord hoort bij de rode punt. Nu kun je de andere richtingen aflezen.','🧭'],
    ['Je kijkt naar het noorden. Waar ligt het oosten?',['Rechts van jou','Links van jou','Achter jou'],0,'Kijk naar de O op het kompas. Als je naar het noorden kijkt, ligt het oosten rechts van jou.','🌳']
  ]
  let beurt=0
  function vraag() {
    if(beurt===vragen.length) {
      beeld.innerHTML='<div class="prijs">🏆</div><b>Alle zes gevonden!</b>'
      les.innerHTML='<h3>Goed gedaan!</h3><p>Laat aan een klasgenoot zien hoe je met een kompas het noorden vindt.</p>'
      knop(les,'Nog eens spelen',()=>{beurt=0;vraag()})
      knop(les,'Ga op schattenjacht',()=>toon(6))
      knop(les,'Terug naar het kompas',()=>toon(3))
      return
    }
    const [tekst,keuzes,juist,uitleg,icoon]=vragen[beurt]
    beeld.innerHTML='<div class="prijs">'+icoon+'</div><strong>Vraag '+(beurt+1)+' van 6</strong><progress max="6" value="'+beurt+'" aria-label="Opgelost"></progress>'
    les.innerHTML='<h3>'+tekst+'</h3><div id="antwoorden"></div><p id="reactie" role="status"></p>'
    const opties=kies('antwoorden')
    keuzes.forEach((antwoord,i)=>knop(opties,antwoord,e=>{
      const goed=i===juist
      kies('reactie').textContent=(goed?'Juist! ':'Nog niet. ')+uitleg+(goed?'':' Kies nog eens.')
      kies('reactie').className='proef'
      e.currentTarget.disabled=true
      if(goed) {
        e.currentTarget.setAttribute('aria-pressed','true')
        Array.from(opties.children).forEach(b=>b.disabled=true)
        beeld.querySelector('progress').value=beurt+1
        beeld.querySelector('.prijs').textContent='⭐'
        knop(les,beurt===5?'Klaar!':'Volgende vraag →',()=>{beurt++;vraag()}).focus({preventScroll:true})
      }
    }))
  }
  vraag()
}
lessen.forEach(([naam],i)=>knop(nav,(i+1)+' · '+naam,()=>toon(i)))
toon(location.hash==='#schattenjacht'?6:0)
