// De pagina is al opgemaakt. Voeg uitsluitend tekenopdrachten toe aan de
// inhoudsstroom, zonder de paginagrootte, schaal of paginering te wijzigen.
(() => {
  const tekst = 'Gemaakt met Zisa Tools · www.jufzisa.be';
  const markering = '% Zisa Tools voetregel';
  function teken({page, pageContext}) {
    const box = pageContext?.mediaBox;
    if (!box || !page?.length || page.some(regel => typeof regel === 'string' &&
        (regel.startsWith(markering) || regel.includes(tekst)))) return;
    // PDF-coördinaten zijn punten vanaf linksonder, ook voor documenten
    // die met mm of pixels zijn gemaakt. F1 is jsPDF's standaard Helvetica.
    const breedte = box.topRightX - box.bottomLeftX;
    const hoogte = box.topRightY - box.bottomLeftY;
    if (breedte < 175 || hoogte < 100) return;
    const x = box.bottomLeftX + (breedte - 147.152) / 2;
    const y = box.bottomLeftY + 15;
    page.push(markering + '\nq\n0.36 g\nBT\n/F1 8 Tf\n' + x.toFixed(3) + ' ' + y +
      ' Td\n(' + tekst.replace('·', '\\267') + ') Tj\nET\nQ');
  }
  // html2pdf bevat een eigen jsPDF-instantie.
  window.zisaPdfVoet = pdf => pdf.internal.events.subscribe('putPage', teken);
  const events = window.jspdf?.jsPDF?.API?.events;
  if (events && !events.some(([,fn]) => fn === teken)) events.push(['putPage', teken]);
})();
