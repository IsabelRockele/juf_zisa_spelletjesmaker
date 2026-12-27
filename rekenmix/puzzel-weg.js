// Bewaar ook de getallen die in bewerkingsmodus verborgen zijn.
window.rekenmixPad={
  lees(){
    if(currentViewMode!=='template-canvas'||!currentTemplateGrid)throw Error('Teken je weg en klik eerst op “Toon mijn pad”.');
    const pad=currentDrawnPath.map(({row,col,branchLetter})=>{
      const sleutel=row+','+col;
      return {row,col,branchLetter,waarde:verwijderdeVakjes.get(sleutel)||currentTemplateGrid[row][col].value,leeg:verwijderdeVakjes.has(sleutel)};
    });
    if(!pad.some(v=>v.waarde))throw Error('Vul de vakjes van je pad in. Via “Vakjes leegmaken” verberg je de antwoorden.');
    return pad;
  },
  herstel(pad){
    currentDrawnPath=pad.map(({row,col,branchLetter})=>({row,col,branchLetter}));
    showMyPathTemplate();
    for(const {row,col,waarde,leeg} of pad){
      const sleutel=row+','+col;
      origineleWaarden.set(sleutel,waarde);
      currentTemplateGrid[row][col].value=leeg?'':waarde;
      if(leeg)verwijderdeVakjes.set(sleutel,waarde);
    }
    stopBewerkModus();
  }
};
