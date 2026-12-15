const kies = id => document.getElementById(id)
const bord = kies('kompas')
const acht = kies('acht')
const stil = matchMedia('(prefers-reduced-motion: reduce)')
const rond = graden => (graden % 360 + 360) % 360
let hoek = 45
// Hoek en naalduitslag zijn relatief aan het noorden op de kaart.
let kaartNoord = 0
let sleep = null
let naald = 0
let snelheid = 0
let frame = 0
let vorigeTijd = 0

function teken() {
  tekenKompas(bord, kaartNoord + hoek, kaartNoord + naald, acht.checked)
}

// Een gedempte trilling rond het vaste magnetische noorden.
function beweeg(tijd) {
  const dt = Math.min(0.032, (tijd - vorigeTijd) / 1000)
  vorigeTijd = tijd
  snelheid -= (115 * naald + 8 * snelheid) * dt
  naald += snelheid * dt
  if (stil.matches || (Math.abs(naald)<0.05 && Math.abs(snelheid)<0.3)) {
    naald = snelheid = frame = 0
  } else {
    frame = requestAnimationFrame(beweeg)
  }
  teken()
}

function draai(delta, los = true) {
  hoek = rond(hoek + delta)
  if (los && Math.min(hoek,360-hoek)<6) hoek = 0
  const graden = rond(Math.round(hoek))
  bord.setAttribute('aria-valuenow', graden)
  bord.setAttribute('aria-valuetext', graden + ' graden met de klok mee vanaf het noorden')
  if (los) bord.dispatchEvent(new Event('stand'))
  if (!stil.matches && delta) {
    snelheid = Math.max(-65, Math.min(65, snelheid + delta * 1.4))
    if (!frame) {
      vorigeTijd = performance.now()
      frame = requestAnimationFrame(beweeg)
    }
  }
  teken()
}

function positie(event) {
  const vak = bord.getBoundingClientRect()
  const x = event.clientX - vak.left - vak.width/2
  const y = event.clientY - vak.top - vak.height/2
  if (Math.hypot(x,y) < vak.width*.09) return null
  return Math.atan2(y,x)*180/Math.PI
}

bord.onpointerdown = event => {
  if (sleep || event.button !== 0) return
  bord.setPointerCapture(event.pointerId)
  sleep = { id:event.pointerId, start:positie(event) }
}
bord.onpointermove = event => {
  if (sleep?.id !== event.pointerId) return
  const nu = positie(event)
  if (nu !== null && sleep.start !== null) draai(rond(nu - sleep.start + 180)-180, false)
  sleep.start = nu
}
bord.onlostpointercapture = event => {
  if (sleep?.id !== event.pointerId) return
  sleep = null
  draai(0)
}
bord.onkeydown = event => {
  const stap = { ArrowLeft:-45, ArrowRight:45, ArrowDown:-45, ArrowUp:45, Home:-hoek }[event.key]
  if (stap === undefined) return
  event.preventDefault()
  draai(stap)
}
kies('links').onclick = () => draai(-45)
kies('rechts').onclick = () => draai(45)
kies('uitlijnen').onclick = () => draai(hoek>180 ? 360-hoek : -hoek)

acht.onchange = () => {
  kies('extra').hidden = !acht.checked
  teken()
}
const scherm = kies('scherm')
scherm.hidden = !document.fullscreenEnabled
scherm.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    scherm.hidden = true
  }
}
document.onfullscreenchange = () => {
  scherm.textContent = document.fullscreenElement ? 'Kleiner scherm' : 'Volledig scherm'
}
draai(0)
