(() => {
 const aside=document.querySelector('aside'), tabs=document.querySelector('#tabs');
 const menu=document.querySelector('#meet-graden');
 const groups=[...aside.querySelectorAll('.tab-panel .group')].filter(g=>g.querySelector('input[id^=count-]'));
 const panels=[...aside.querySelectorAll('[data-panel]')];
 const bands={
  sort:'123',position:'23',motion:'123',circles:'23',mapscale:'3',measure3:'3',flat:'123',perimeter:'23',area:'123',solids:'123',similarity:'123',lines:'123',angles:'123',
  mirror:'123',printer:'23',blocks:'23',views:'123',patterns:'12',space:'1'
 };
 const levels=new Map();
 function allow(grades,keys){for(const key of keys.split(' '))levels.set(key,grades)}
 allow('12','square-select rectangle-select square-count flatCross flatColorTable flatColor flatPhotoMatch flatPhotoFind flatPictureFind flatPiecesMatch solidRollSlide solidSortPictures lineNameWrite lineNameMatch lineSceneTrace lineRelationChoose lineRelationHelp angle-mark mirror-check mirror-color object-views');
 allow('23','properties draw quadrilateral-compare triangle-sort triangle-classify triangle-maze lines-floorplan segments-grid segments-blank angle-extend angle-two');
 allow('3','angle-measure angle-draw');
 allow('12','juniorGrid juniorLines juniorArms juniorCorners juniorSort juniorSet');
 allow('123','opposite-mark juniorHalf mirror-check mirror-color object-views');
 allow('23','midClass midTriangle midQuad midDiag midCircle midParts midAxes midMove midTurn midCells midPoints midBuild midArea midScale upperSight upperCoords');
 allow('123','angle-extend angle-two');
 allow('23','midRule formUnitTable');
 allow('23','upperNested upperNet area');
 allow('123','midArea');
 const modesPerGraad={
   1:{midArea:[0]},
   2:{formBlock:[0,1,2,3],formMeasure:[0,1],formAngle:[0,1],upperNested:[0],upperNet:[3]}
 };
 const intro={
  2:'juniorGrid juniorSort juniorSet juniorLines juniorCorners juniorArms juniorMarks juniorHalf formCount formConnect formEstimate formLetters formGridLines formOnce juniorMotion juniorPlan square-select rectangle-select square-count flatCross flatColorTable flatColor flatPhotoMatch flatPhotoFind flatPictureFind flatPiecesMatch solidSortPictures solidRollSlide lineNameWrite lineNameMatch lineSceneTrace lineRelationChoose lineRelationHelp angle-mark mirror-check mirror-color object-views patternHelp patternRecognize patternRepeat patternUnit patternClassify',
  3:'recognize shape-property-match square-rectangle-finish opposite-mark piece-identify piece-build tetris-line solids solidHelp lines-vocabulary lineGridDraw lines-recognize lineSidesTrace angle-elements angle-right-mark angle-extend angle-two angles-recognize angle-parts juniorHalf mirror-check mirror-axis mirror-recognize mirror-color object-views viewpointMatch viewpointNumber juniorMotion midCells midArea midScale midBuild block-count block-match midPick perimeter-help perimeter-grid perimeter-steps midAxes midMove midTurn midShift formNameTurn formEstimate formLengths formSides'
 };
 const later={
  1:'juniorFamily juniorArms juniorMarks formSort formLetters formGridLines lines-vocabulary lineGridDraw lineNameMatch lineNameWrite lineRelationChoose lineSceneTrace lineSidesTrace lineRelationHelp angle-elements angle-right-mark angle-extend angle-two angles-recognize angle-parts square-rectangle-finish opposite-mark square-count spaceWalls',
  2:'formLArea formDissect formFamilies midPick midSides midQuad midCircle midParts midPoints upperCoords formPlot upperSight upperEye formBlock formLengths formTwoWays formUnitTable formMeasure formEdges formFace formComplete formQuad formSplitAngle formParts quadrilateral-compare triangle-classify area'
 };
 const extra={
  2:'upperNet upperNested formIso perimeter-schoolyard perimeter-terrace perimeter-market',
  3:'formSymbols formRecipe upperPolyArea upperScale formInterior'
 };
 function level(key,g){
   if(extra[g]?.split(' ').includes(key))return 'Uitdaging';
   if(later[g]?.split(' ').includes(key))return g==='1'?'Vanaf L2':'Vanaf L4';
   if(intro[g]?.split(' ').includes(key))return 'Herhaling';
   return '';
 }
 // Bewaar de keuzes van de leerkracht per graad, ook na een uitstap naar Alle graden.
 const limited={
   lineRecognizeOptions:{1:['perpendicular','perpendicularCross','ray']},
   lineDrawOptions:{1:['perpendicular','perpendicularCross','ray']},
   angleRecognizeOptions:{1:['straight']},
   areaShapes:{2:['circle','triangle','parallelogram','trapezoid','rhombus']},
   perimeterShapes:{2:['circle']}
 };
 const checks=Object.entries(limited).flatMap(([id,limits])=>Array.from(document.querySelectorAll('#'+id+' input'),input=>({input,limits,initial:input.checked,values:{}})));
 const composite=document.querySelector('#compositeArea');
 checks.push({input:composite,limits:{2:[composite.value]},initial:composite.checked,values:{}});
 let previous;
 const rememberedModes=new Map();
 const byType=new Map();
 for(const group of groups){
   const key=group.querySelector('input[id^=count-]').id.slice(6);
   const panel=group.closest('[data-panel]').dataset.panel;
   const grades=group.dataset.scope||levels.get(key)||(key.startsWith('junior')?'1':key.startsWith('mid')?'2':key.startsWith('upper')?'3':(/^(parallel-|perpendicular-)/.test(key)?'23':bands[panel]));
   group.dataset.grades=grades;
   byType.set(key.replace(/-([a-z])/g,(_,x)=>x.toUpperCase()),grades);
 }
 function arrows(){
   document.querySelector('#tabsLeft').disabled=tabs.scrollLeft<2;
   document.querySelector('#tabsRight').disabled=tabs.scrollWidth-tabs.clientWidth-tabs.scrollLeft<2;
 }
 tabs.addEventListener('scroll',arrows);
 new ResizeObserver(arrows).observe(tabs);
 function select(tab){
   for(const b of tabs.querySelectorAll('.tab')){
     b.classList.toggle('active',b===tab);
     b.setAttribute('aria-pressed',String(b===tab));
   }
   for(const p of panels)p.classList.toggle('active',p.dataset.panel===tab.dataset.tab);
   if(!menu.classList.contains('grid')){
    const r=tab.getBoundingClientRect(),t=tabs.getBoundingClientRect();
    if(r.left<t.left||r.right>t.right)tabs.scrollLeft+=r.left-t.left-4;
   }
   aside.scrollTop=0;
   arrows();
 }
 for(const tab of tabs.querySelectorAll('.tab'))tab.onclick=()=>select(tab);
 function choose(grade){
   for(const {input,limits,initial,values} of checks){
     if(previous)values[previous]=input.checked;
     const hide=!!limits[grade]?.includes(input.value);
     input.closest('label').hidden=hide;
     input.checked=!hide&&(values[grade]??initial);
   }
   for(const btn of menu.querySelectorAll('[data-g]'))btn.setAttribute('aria-pressed',String(btn.dataset.g===grade));
   const included=grades=>grade==='0'||grades.includes(grade);
   for(const group of groups){
     group.hidden=!included(group.dataset.grades);
     const key=group.querySelector('input[id^=count-]').id.slice(6);
     const title=group.querySelector('.group-title'),hint=level(key,grade);
     if(title){
       if(hint)title.dataset.niveau=hint;
       else delete title.dataset.niveau;
     }
     if(!Object.values(modesPerGraad).some(table=>table[key]))continue;
     const allowed=modesPerGraad[grade]?.[key];
     if(previous&&(previous==='0'||group.dataset.grades.includes(previous)))rememberedModes.set(previous+key,Number(group.dataset.mode));
     const choices=group.querySelectorAll('.jr-modes button');
     for(const b of choices)b.hidden=!!allowed&&!allowed.includes(Number(b.dataset.mode));
     const wanted=rememberedModes.get(grade+key)??0;
     const next=allowed&&!allowed.includes(wanted)?allowed[0]:wanted;
     if(next!==Number(group.dataset.mode))choices[next].click();
   }
   previous=grade;
   for(const box of aside.querySelectorAll('.junior-options'))box.hidden=!box.querySelector('.group:not([hidden])');
   for(const panel of panels){
     const key=panel.dataset.panel;
     tabs.querySelector('[data-tab="'+key+'"]').hidden=!included(bands[key]);
     for(const h of panel.querySelectorAll(':scope > h3')){
       let el=h.nextElementSibling;
       while(el&&!el.matches('h3')&&!el.matches('.group:not([hidden])'))el=el.nextElementSibling;
       h.hidden=!el||el.matches('h3');
     }
   }
   const quick=document.querySelector('#addType');
   for(const o of quick.options)o.disabled=o.hidden=!included(byType.get(o.value)||'123');
   if(quick.selectedOptions[0]?.hidden)quick.value=[...quick.options].find(o=>!o.hidden).value;
   select(tabs.querySelector('.active:not([hidden])')||tabs.querySelector('.tab:not([hidden])'));
 }
 for(const b of menu.querySelectorAll('[data-g]'))b.onclick=()=>choose(b.dataset.g);
 function mode(grid){
   menu.classList.toggle('grid',grid);
   for(const b of menu.querySelectorAll('[data-grid]'))b.setAttribute('aria-pressed',String(Boolean(+b.dataset.grid)===grid));
   requestAnimationFrame(()=>select(tabs.querySelector('.active')));
 }
 for(const b of menu.querySelectorAll('[data-grid]'))b.onclick=()=>{
   mode(!!+b.dataset.grid);
   try{localStorage.setItem('zisa.meetkunde.grid',b.dataset.grid)}catch{}
 };
 choose(location.hash==='#derde'?'3':location.hash==='#tweede'?'2':'1');
 let grid=false;
 try{grid=localStorage.getItem('zisa.meetkunde.grid')==='1'}catch{}
 mode(grid);
})();
