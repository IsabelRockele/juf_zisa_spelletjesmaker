// Dezelfde wijzerplaat voor het keuzemenu en het digibord.
function tekenKompas(canvas, hoek, naald, acht, klein = false) {
  const c = canvas.getContext('2d')
  const schaal = canvas.width / 600
  const rad = Math.PI / 180
  c.setTransform(schaal, 0, 0, schaal, canvas.width/2, canvas.height/2)
  c.clearRect(-300,-300,600,600)

  function cirkel(r, kleur) {
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.fillStyle = kleur
    c.fill()
  }
  function metaal(r, kleuren) {
    const g = c.createLinearGradient(-r*.6,-r*.8,r*.6,r*.8)
    kleuren.forEach((kleur,i) => g.addColorStop(i/(kleuren.length-1), kleur))
    cirkel(r,g)
  }
  function punt(lengte, breedte, links, rechts) {
    for (const kant of [-1,1]) {
      c.beginPath()
      c.moveTo(0,-lengte)
      c.lineTo(kant*breedte,0)
      c.lineTo(0,0)
      c.fillStyle = kant < 0 ? links : rechts
      c.fill()
    }
  }
  const goud = ['#fff6bd','#f2ac33','#fff2a1','#c1791b','#ffcf59']
  const inkt = '#123d52'
  cirkel(289,'#73421e')
  metaal(285,goud)
  cirkel(270,'#835019')
  metaal(267,['#173948','#346478','#102f42'])
  cirkel(251,'#f1bc58')
  metaal(247,['#e1e9e1','#fffdf2','#fff9df'])
  c.save()
  c.rotate(hoek*rad)
  // Het lipje en de letters zitten vast aan de kast van het zakkompas.
  c.fillStyle = '#814c16'
  c.fillRect(-24,-298,48,21)
  c.fillStyle = '#ffdb71'
  c.fillRect(-20,-295,40,16)
  for(let i=0;i<120;i++) {
    const groot = i%5 === 0
    c.fillStyle = groot ? inkt : '#6a8e92'
    c.fillRect(groot?-2:-1,-241,groot?4:2,groot?17:8)
    if(i%5 === 0) {
      c.fillStyle = '#ffdf86'
      c.fillRect(-2,-264,4,9)
    }
    c.rotate(3*rad)
  }
  const namen = ['N','NO','O','ZO','Z','ZW','W','NW']
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for(let i=0;i<8;i++) {
    const hoofd = i%2 === 0
    punt(hoofd?153:118, hoofd?35:25, '#b0d6d3','#69a4a8')
    if(hoofd || acht) {
      c.fillStyle = i===0 ? '#bf262a' : hoofd ? inkt : '#24656b'
      c.font = 'bold '+(klein?74:hoofd?54:32)+'px Arial'
      c.save()
      c.translate(0,klein?-184:-191)
      c.rotate(-i*45*rad)
      c.fillText(namen[i],0,0)
      c.restore()
    }
    c.rotate(45*rad)
  }
  c.restore()
  c.save()
  c.rotate(naald*rad)
  c.shadowColor = '#10284055'
  c.shadowBlur = 9*schaal
  c.shadowOffsetY = 6*schaal
  punt(160,27,'#ff5245','#c91b31')
  c.rotate(Math.PI)
  punt(160,27,'#13395d','#3683b6')
  c.restore()
  cirkel(25,inkt)
  metaal(21,goud)
  cirkel(8,inkt)
}

{
  const knop = document.getElementById('kompas-knop')
  if (knop) tekenKompas(knop,0,32,false,true)
}
