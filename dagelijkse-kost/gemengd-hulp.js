/* Eigen hulpmiddelen per bewerking, met de bestaande generators en weergave. */

const GemengdHulp = (() => {

  let niveau = 100, brug = 'zonder';

  const weergaven = Object.fromEntries([...document.querySelectorAll('#tot100-hulp option')]

    .filter(option=>option.value!=='vakje').map(option=>[option.value,option.textContent]));

  const metBrug=['brug-lijnen','brug-splits','sprongen-brug-as','sprongen-brug-splits'];

  const zonderBrug=['mab','sprongen','sprongen-leeg','lijnen'];

  function typesVoor(op,n,b){

    const cfg=configuratie(op);

    return Generator.getTypes(op,n,b,cfg.hulpmiddelen).filter(t=>pastBijTypes(cfg.tot100Hulp,[t]));

  }

  function fiches(blok){

    const configs=blok.oefeningen.map(o=>o.hulpConfig).filter(c=>c?.tot100Hulp==='cirkelrekenen' && c.cirkelFiche);

    return [...new Map(configs.map(c=>[c.bewerking,c])).values()];

  }

  function pastBijTypes(key, types) {

    if(metBrug.includes(key))return types.every(t=>/^TE[+-](E|TE)$/.test(t));

    if(zonderBrug.includes(key))return types.every(t=>/^TE[+-]TE$/.test(t));

    return !key?.includes('duizend-splits') || types.every(type => /^(HTE[+-][ET]|HT[+-]T)$/.test(type));

  }

  const opties = [

    ['','Invulhokje'], ...Object.entries(weergaven),

    ['splitsbeen','Splitsbeen'], ['schrijflijnen','Schrijflijnen'],

    ['splitsbeen+schrijflijnen','Splitsbeen en schrijflijnen'],

    ['aanvullen','Aanvullen'], ['compenseren','Compenseren'], ['transformeren','Transformeren'],

    ...Object.entries(Tot20Hulp.soorten).map(([k,v])=>[k,v[0]])

  ];

  const varianten = {

    aanvullen: [['zonder-schema','Zonder schema'],['met-schema','Met schema'],['met-schijfjes','Met schijfjes']],

    compenseren: [['met-tekens','Met + en −'],['zonder-tekens','Zelf tekens invullen'],['zelf-kringen','Zelf kringen en pijl tekenen'],['zonder-hulp','Alleen schrijflijnen']],

    transformeren: [['schema','Met schema'],['pijltjes','Met pijltjes'],['kaal','Zonder schema of pijltjes']]

  };

  function configuratie(op) {

    const kaart=document.getElementById('gem-hulp-'+op);

    const key=kaart?.querySelector('select').value || '';

    const config={hulpmiddelen:key && !weergaven[key] ? key.split('+') : []};

    if(weergaven[key]) config.tot100Hulp=key;

    if(key==='cirkelrekenen')for(const input of kaart.querySelectorAll('[data-cirkel]'))config[input.dataset.cirkel]=input.checked;

    if (varianten[key]) config[key+'Variant']=kaart.querySelector('.gem-hulp-variant').value;

    config.tienraamStructuur=kaart?.querySelector('.gem-tienraam-structuur select')?.value || 'twee';

    config.metVoorbeeld=!!kaart?.querySelector('.gem-hulp-voorbeeld').checked;

    config.splitspositie=document.querySelector('[name="gem-splitspositie"]:checked')?.value || 'aftrekker';

    config.schrijflijnenAantal=niveau===20&&brug==='zonder'?3:Number(document.querySelector('[name="gem-schrijflijnen-aantal"]:checked')?.value || 2);

    return config;

  }

  function extra() { return Object.fromEntries(['optellen','aftrekken'].map(op=>[op,configuratie(op)])); }

  function toonVoorbeeld(kaart,op) {

    const details=kaart.querySelector('details'); if(!details.open)return;

    const cfg=configuratie(op), types=Generator.getTypes(op,niveau,brug,cfg.hulpmiddelen);

    cfg.tot100Voorbeeld = !!cfg.tot100Hulp && cfg.metVoorbeeld;

    const gekozen=document.querySelector('#cg-gem-aft-types input[value="T-TE"]:checked');
    const type=niveau===20&&brug==='zonder'&&op==='aftrekken'?(gekozen?'T-TE':'TE-TE'):types.find(t=>t!=='Gemengd' && pastBijTypes(cfg.tot100Hulp,[t]));

    const blok=Generator.maakBlok({...cfg,bewerking:op,niveau,brug,oefeningstypes:[type||'Gemengd'],aantalOefeningen:2});

    const host=kaart.querySelector('.hulp-voorbeeld-inhoud');host.replaceChildren();if(!blok)return;

    const vb=Preview.maakHulpmiddelVoorbeeld(blok);host.append(vb);

    requestAnimationFrame(()=>{vb.style.width='360px';vb.style.zoom=Math.min(1,(host.clientWidth-16)/360);Preview.positioneerBlok(vb);});

  }

  function update(n,b) {

    niveau=Number(n);brug=b;

    const hoofd=document.getElementById('kaart-gem-hulpmiddelen');

    if(!hoofd)return;

    hoofd.style.display='block';

    let paneel=document.getElementById('gem-hulp-extra');

    if(!paneel){

      paneel=document.createElement('div');paneel.id='gem-hulp-extra';

      paneel.innerHTML='<style>#gem-hulp-extra select{width:100%;max-width:100%}#gem-hulp-extra .cirkel-opties label{display:flex;align-items:center;gap:6px}</style>';

      for(const op of ['optellen','aftrekken']){

        const kaart=document.createElement('div');kaart.id='gem-hulp-'+op;kaart.className='form-rij';

        kaart.innerHTML=`<label for="gem-hulp-keuze-${op}">${op==='optellen'?'Bij optellen':'Bij aftrekken'}</label><select id="gem-hulp-keuze-${op}"></select><select class="gem-hulp-variant" aria-label="Variant bij ${op}" style="display:none;margin-top:8px"></select><label class="gem-tienraam-structuur" style="display:none;margin-top:8px">Structuur van de tienramen<select><option value="twee">Twee-structuur (per kolom)</option><option value="vijf">Vijf-structuur (eerst de bovenste rij)</option></select></label><label class="hulp-eerste-voorbeeld"><input type="checkbox" class="gem-hulp-voorbeeld"> Eerste ${op==='optellen'?'plussom':'minsom'} uitwerken</label><details class="gem-hulp-detail"><summary>Voorbeeld</summary><div class="hulp-voorbeeld-inhoud"></div></details>`;

        const cirkel=document.createElement('div');

        cirkel.className='cirkel-opties';

        for(const [key,tekst] of Object.entries({cirkelLetters:'Rangletters boven de cirkels',cirkelKleuren:'Kleuren per rang',cirkelFiche:'Hulpfiche op de pagina'})){

          const label=document.createElement('label'),input=document.createElement('input');

          input.type='checkbox';input.id=op+'-'+key;input.dataset.cirkel=key;

          label.append(input,tekst);cirkel.append(label);

        }

        kaart.querySelector('select').after(cirkel);

        kaart.addEventListener('change',e=>{

          if(e.target!==kaart.querySelector('select')){toonVoorbeeld(kaart,op);return;}

          const containers=['cg-gem-opt-types','cg-gem-aft-types'].map(id=>document.getElementById(id));

          const keuzes=containers.map(el=>new Set([...el.querySelectorAll('input:checked')].map(n=>n.value)));

          if(niveau===20&&brug==='zonder'){vulVarianten(kaart);toonVoorbeeld(kaart,op);return;} App.verversGemengdHulp();

          containers.forEach((el,i)=>el.querySelectorAll('input').forEach(input=>{

            if(keuzes[i].has(input.value)&&!input.checked)input.closest('label').click();

          }));

        });

        kaart.querySelector('details').addEventListener('toggle',()=>toonVoorbeeld(kaart,op));paneel.append(kaart);

      }

      hoofd.querySelector('.form-rij').style.display='none';

      hoofd.querySelector('.kaart-titel').after(paneel);

    }

    for(const op of ['optellen','aftrekken']){

      const kaart=document.getElementById('gem-hulp-'+op),select=kaart.querySelector('select'),oud=select.value;

      const beschikbaar=opties.filter(([key])=>{

        if(niveau===20&&brug==='zonder')return !key||key==='invullijn'||op==='aftrekken'&&key==='schrijflijnen';
        if(key==='invullijn')return true;

        if(metBrug.includes(key))return niveau===100&&brug==='met';

        if(zonderBrug.includes(key))return niveau===100&&brug==='zonder';

        if(niveau<=10)return !key||key==='invullijn';

        if(!key)return true;

        if(key==='cirkelrekenen')return [20,100,1000].includes(niveau);

        if(key.includes('duizend-splits'))return niveau===1000 && brug!=='zonder';

        if(brug==='zonder')return (niveau===20&&op==='aftrekken'&&key==='schrijflijnen')||

          (niveau>=1000&&key==='schrijflijnen')||(niveau===1000&&['splitsbeen','splitsbeen+schrijflijnen'].includes(key));

        if(Tot20Hulp.soorten[key])return niveau===20&&brug==='met'&&(key.startsWith('aftrek-')===(op==='aftrekken'));

        if(key==='aanvullen' && op!=='aftrekken')return false;

        if(['aanvullen','compenseren','transformeren'].includes(key))return niveau>=100;

        return true;

      });

      const rang=k=>!k?0:k==='invullijn'?1:2;beschikbaar.sort(([a],[b])=>rang(a)-rang(b));select.replaceChildren(...beschikbaar.map(([v,t])=>new Option(v==='invullijn'?'Invullijn':

        niveau===20&&brug==='zonder'&&v==='schrijflijnen'?'3 schrijflijnen':t,v)));

      select.value=beschikbaar.some(([v])=>v===oud)?oud:'';



      hoofd.querySelector('.kaart-titel').lastChild.textContent='Rekenhulpmiddelen voor gewone sommen';



      vulVarianten(kaart);toonVoorbeeld(kaart,op);

    }

    const configs=extra();

    document.getElementById('rij-gem-splitspositie').style.display=configs.aftrekken.hulpmiddelen.includes('splitsbeen')?'block':'none';

    document.getElementById('rij-gem-schrijflijnen-aantal').style.display=!(niveau===20&&brug==='zonder')&&Object.values(configs).some(c=>c.hulpmiddelen.includes('schrijflijnen'))?'block':'none';

  }

  function vulVarianten(kaart){

    const key=kaart.querySelector('select').value,select=kaart.querySelector('.gem-hulp-variant');

    kaart.querySelector('.cirkel-opties').style.display=key==='cirkelrekenen'?'block':'none';

    if(select.dataset.key!==key){select.replaceChildren(...(varianten[key]||[]).map(([v,t])=>new Option(t,v)));select.dataset.key=key;}

    select.style.display=varianten[key]?'block':'none';

    kaart.querySelector('.gem-tienraam-structuur').style.display=key.includes('tienra')?'block':'none';

    const voorbeeld=kaart.querySelector('.gem-hulp-voorbeeld');

    const kanVoorbeeld=!!weergaven[key] || !!Tot20Hulp.soorten[key] || key.includes('schrijflijnen') || ['compenseren','transformeren'].includes(key);

    voorbeeld.closest('label').style.setProperty('display',kanVoorbeeld?'flex':'none','important');

    if(!kanVoorbeeld)voorbeeld.checked=false;

  }

  function filterTwintig(){
    const hoofd=document.getElementById('kaart-gem-hulpmiddelen'),plus=document.getElementById('gem-hulp-optellen');
    if(!plus)return;
    const zonder=niveau===20&&brug==='zonder';
    plus.style.display='';
    if(!zonder)return;
    const nodig=[...document.querySelectorAll('#cg-gem-aft-types input:checked')].some(i=>['TE-TE','T-TE','__alles__'].includes(i.value));
    const kaart=document.getElementById('gem-hulp-aftrekken');
    hoofd.style.display='block';const stap=kaart.querySelector('option[value=schrijflijnen]');if(stap)stap.hidden=!nodig;
    if(!nodig&&kaart.querySelector('select').value==='schrijflijnen'){kaart.querySelector('select').value='';vulVarianten(kaart)}
    if(nodig)toonVoorbeeld(kaart,'aftrekken');
  }
  return {update,extra,pastBijTypes,typesVoor,fiches,filterTwintig};

})();



// De preview gebruikt een apart rekenvenster. Werk vanuit de bewaarde

// opdracht, ook als in de keuzebalk inmiddels andere opties zijn gekozen.

window.wijzigGemengdeSom = function(blok,index,vernieuw){

  const {config,oefeningen}=blok;

  if(index!=null&&!vernieuw){

    oefeningen.splice(index,1);

  }else{

    const aantal=oefeningen.length+1;

    const meerderheid=Math.ceil(aantal*.67);

    const doelPlus=config.verhouding==='meer-opt'?meerderheid:

      config.verhouding==='meer-aft'?aantal-meerderheid:Math.ceil(aantal/2);

    const aantalPlus=oefeningen.filter(o=>o.hulpConfig.bewerking==='optellen').length;

    const gewenst=vernieuw?oefeningen[index].hulpConfig.bewerking:

      aantalPlus<doelPlus?'optellen':'aftrekken';

    const gebruikt=new Set(oefeningen.map(o=>o.vraag));

    let nieuw,reserve;

    for(let i=0;i<4&&!nieuw;i++){

      const groep=Generator.maakGemengdBlok({...config,aantalOefeningen:24});

      const vrij=groep?.oefeningen.filter(o=>!gebruikt.has(o.vraag))||[];

      nieuw=vrij.find(o=>o.hulpConfig.bewerking===gewenst);

      if(!vernieuw)reserve??=vrij[0];

    }

    nieuw??=reserve;

    if(!nieuw)return false;

    if(vernieuw)oefeningen[index]=nieuw;

    else oefeningen.push(nieuw);

  }

  const gezien=new Set();

  for(const {hulpConfig:hulp} of oefeningen){

    const op=hulp.bewerking;

    hulp.metVoorbeeld=!gezien.has(op)&&!!config.hulpPerBewerking[op].metVoorbeeld;

    hulp.tot100Voorbeeld=hulp.metVoorbeeld&&!!hulp.tot100Hulp;

    gezien.add(op);

  }

  config.aantalOefeningen=oefeningen.length;

  return true;

};
