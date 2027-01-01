(()=>{
 const kind=document.currentScript.dataset.view;
 if(window!==top && !new URLSearchParams(location.search).has('blad'))return;
 const css=document.createElement('style');
 css.textContent=`
 @media screen { html body .layout.mg-full>aside{display:none!important} html body .layout.mg-full>.work{grid-column:1/-1!important;width:100%!important;box-sizing:border-box}
 html body button:is(.blad-groot,.bk-groot,.mg-expand,#groter){font:800 14px ZisaMenu,Arial,sans-serif!important;color:#135748!important;background:#e2f6ef!important;border:1px solid #b7dfd1!important;border-radius:12px!important;padding:10px!important;cursor:pointer;white-space:nowrap;flex:none}
 html body .preview-zone.bk-breed{display:flex!important;position:fixed!important;inset:0!important;z-index:8900!important;background:#f3f0f2;width:100%!important;height:100dvh!important;max-width:none!important;margin:0!important}
 html body .bk-breed #preview-inhoud{width:100%;max-width:1120px!important;margin-inline:auto;box-sizing:border-box}
 html body.zt-dashboard.blad-open>#dashboard,html body .blad-open>aside{display:none!important}
 html body.zt-dashboard.blad-open>main#preview{width:100%!important;margin:0!important;box-sizing:border-box}
 html body.zt-dashboard #preview>#werkblad{zoom:var(--blad-zoom,1)}
 html body .blad-open>:is(.preview-panel,.pro-preview),html body .blad-open>.preview-wrap{grid-column:1/-1!important;width:100%!important;max-width:none!important}
 html body .blad-open>:is(.preview-panel,.pro-preview) .preview-card{max-width:none!important;width:100%!important;box-sizing:border-box}
 html body .preview-card-header.blad-balk{display:flex!important;align-items:center}
 html body .blad-open>:is(.preview-panel,.pro-preview) .preview-card-body:has(.canvas-frame){display:flex!important;flex-direction:column!important;align-items:stretch!important}
 html body .blad-open>:is(.preview-panel,.pro-preview) .canvas-frame{width:100%!important;max-width:100%!important;box-sizing:border-box;zoom:1.2}
 html body :is(.preview-panel,.pro-preview) .canvas-frame:has(>#previewContainer){flex-direction:column!important;justify-content:flex-start!important;align-items:stretch!important;gap:14px}
 html body :is(.preview-panel,.pro-preview) .canvas-frame>#previewContainer{width:100%!important;min-width:0}
 @media(max-width:900px){html body .blad-open>:is(.preview-panel,.pro-preview) .canvas-frame:has(#mainCanvas){padding-inline:4px!important}}
 html body .blad-open>.preview-wrap .tp-papier.tp-staand{zoom:var(--tempo-zoom,1)}
 html body.zt-dashboard.blad-open,html body .blad-open{grid-template-columns:minmax(0,1fr)!important}
 html body .blad-open>:is(.content,.werkblad-zone,section){width:100%!important;max-width:none!important;grid-column:1/-1!important;box-sizing:border-box}
 html body .werkblad-zone #sheet,html body .blad-open #bundelPreview>*{zoom:var(--blad-zoom,1)!important}
 html body .blad-balk{flex-wrap:wrap!important;height:auto!important;flex-shrink:0;gap:8px}
 html body .werkblad-zone #sheet:has(.exercise){width:970px!important;max-width:970px!important;min-width:0!important;box-sizing:border-box;margin-inline:auto!important}
 html body .blad-gi{position:sticky;top:0;z-index:10;align-self:stretch;background:#f5f2f4;padding:8px 0;display:flex;justify-content:flex-start;flex:none}
 }
 @media print{.blad-gi,.blad-groot,.bk-groot,.mg-expand,#groter{display:none!important}}
 `;
 document.head.append(css);
 if(kind==='native')return;
 window.addEventListener('load',()=>{
 const gi=kind==='gi',mix=kind==='mix',bouw=kind==='bouw',tempo=kind==='tempo',kaart=kind==='kaart';
 const zone=document.querySelector(bouw?'main#preview':tempo?'#preview.preview-wrap':kaart?':is(.preview-panel,.pro-preview)':gi?'.werkblad-zone':mix?'main>section':'.main>.content');
 if(!zone)return;
 const desk=gi||bouw||tempo||kaart?zone:zone.querySelector(mix?'#desk':'#bundelPreview');
 let bar=zone.querySelector(kaart?'.preview-card-header':'.toolbar');
 if(gi||bouw||tempo){bar=document.createElement('div');bar.className='blad-gi no-print';zone.prepend(bar)}
 bar.classList.add('blad-balk');
 const btn=document.createElement('button');btn.type='button';btn.className='blad-groot no-print';bar.prepend(btn);
 let open=false;
 function label(){btn.textContent=open?'← Terug naar keuzes':'⛶ Vergroot preview';btn.setAttribute('aria-pressed',String(open));btn.title=open?'Terug naar keuzes (Esc)':'Vergroot preview'}
 function fitPage(){
 if(tempo){zone.style.setProperty('--tempo-zoom',String(Math.min(1.25,Math.max(1,(zone.clientWidth-65)/740))));return}
 if(mix||kaart)return;
 const style=getComputedStyle(desk);
 const w=desk.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
 const width=gi&&desk.querySelector('#sheet .exercise')?970:794;
 zone.style.setProperty('--blad-zoom',String(Math.min(open?1.25:1,Math.max(.25,(w-5)/width))));
 }
 function toggle(){
 const ratio=desk.scrollTop/Math.max(1,desk.scrollHeight);
 open=!open;zone.parentElement.classList.toggle('blad-open',open);label();fitPage();
 if(mix)document.dispatchEvent(new CustomEvent('bladstand',{detail:open}));
 desk.scrollTop=ratio*desk.scrollHeight;
 }
 label();btn.onclick=toggle;
 document.addEventListener('keydown',e=>{
 if(open&&e.key==='Escape'&&!e.defaultPrevented&&![...document.querySelectorAll('dialog[open],[aria-modal=true],.modal-overlay:not([hidden])')].some(el=>el.getClientRects().length))toggle();
 });
 if(gi)new MutationObserver(fitPage).observe(desk.querySelector("#sheet"),{childList:true});
 if(tempo)new MutationObserver(()=>{if(!bar.isConnected)zone.prepend(bar)}).observe(zone,{childList:true});
 if(!mix&&!kaart)new ResizeObserver(fitPage).observe(desk);
 });
})();
