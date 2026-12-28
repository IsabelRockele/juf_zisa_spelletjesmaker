const {onRequest}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
const {createHash}=require('node:crypto');
initializeApp();
const colleague=initializeApp({projectId:'zisa-collegas'},'colleague');
const db=getFirestore();
const origins=['https://tools.jufzisa.be','https://demo.jufzisa.be','https://isabelrockele.github.io'];
const options={region:'europe-west1',cors:origins,maxInstances:3};
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels'}).format(new Date());
const hash=s=>createHash('sha256').update(s).digest('hex');
const proTools={
  "t_zisa_s_rekenmix": "Zisa’s Rekenmix",
  "t_bundel_bewerkingen": "Bundel bewerkingen",
  "t_tempotoetsen": "Tempotoetsen",
  "t_bundel_getalinzicht": "Bundel getalinzicht",
  "t_werkblad_cijferen": "Werkblad cijferen",
  "t_geld_oefenen": "Geld oefenen",
  "t_bundel_meetkunde": "Bundel meetkunde",
  "t_reken_en_kleur": "Reken en kleur",
  "t_rekenweg": "Rekenweg",
  "t_rekenvierkant": "Rekenvierkant",
  "t_rekenpiramide": "Rekenpiramide",
  "t_rekendriehoek": "Rekendriehoek",
  "t_rekencirkel": "Rekencirkel",
  "t_rekenrooster": "Rekenrooster",
  "t_rekenspellen": "Rekenspellen",
  "t_loopspel": "Loopspel",
  "t_rekenavonturen": "Rekenavonturen",
  "t_verliefde_harten": "Verliefde harten",
  "t_mab_en_schema": "MAB en schema",
  "t_bundel_taalsystematiek": "Bundel taalsystematiek",
  "t_bundel_spelling": "Bundel spelling",
  "t_leesbooster": "Leesbooster",
  "t_zisa_lezen": "Zisa Lezen",
  "t_leeskaartjes_per_avi": "Leeskaartjes per AVI",
  "t_leesspel_eigen_woorden": "Leesspel – eigen woorden",
  "t_handschrift": "Handschrift",
  "t_woordzoeker": "Woordzoeker",
  "t_kruiswoordpuzzel": "Kruiswoordpuzzel",
  "t_geheime_boodschap": "Geheime boodschap",
  "t_lettercode": "Lettercode",
  "t_lettertetris": "Lettertetris",
  "t_galgje": "Galgje",
  "t_sudoku": "Sudoku",
  "t_zoek_de_verschillen": "Zoek de verschillen",
  "t_doolhof": "Doolhof",
  "t_pijlenpuzzel": "Pijlenpuzzel",
  "t_slangendoolhof": "Slangendoolhof",
  "t_hexagonaal_raster": "Hexagonaal raster",
  "t_schaduw": "Schaduw",
  "t_punttekening": "Punttekening",
  "t_pixelart": "Pixelart",
  "t_bouwplaten": "Bouwplaten",
  "t_coderen": "Coderen",
  "t_blokkenbouwsels": "Blokkenbouwsels",
  "t_pentomino_studio": "Pentomino Studio",
  "t_plattegrond": "Plattegrond",
  "t_zisa_muziekatelier": "Zisa Muziekatelier",
  "t_zisa_s_tekenwereld": "Zisa's tekenwereld",
  "t_bingo": "Bingo",
  "t_vier_op_een_rij": "Vier op een rij",
  "t_rad": "Rad",
  "t_qr_generator": "QR-generator",
  "t_zisa_spelen": "Zisa Spelen",
  "t_onze_wereldbol": "Onze wereldbol",
  "t_zon_en_planeten": "Zon en planeten",
  "t_bordklok": "Bordklok",
  "t_bundel_kloklezen": "Bundel kloklezen",
  "t_bundel_kalenders": "Bundel kalenders",
  "t_timer": "Timer",
  "t_stiltemeter": "Stiltemeter",
  "t_opvolging_huistaken": "Opvolging huistaken",
  "t_takenbord": "Takenbord",
  "t_planbord": "Planbord"
};
// Enkel voor PRO. Vaste categorieën, met de datum van de server.
async function telPro(req,res){
  const item=req.body?.tel;
  if(req.get('origin')!=='https://tools.jufzisa.be'||Object.keys(req.body).length!==2||
     typeof item!=='string'||(item!=='start'&&!Object.hasOwn(proTools,item))){
    res.status(400).json({error:'Ongeldige telling'});return;
  }
  const date=day();
  const velden=item==='start'?{proStart:FieldValue.increment(1)}:
     {proKlikken:{[item]:{naam:proTools[item],aantal:FieldValue.increment(1)}}};
  try{
    await db.collection('zisa_traffic_days').doc(date+'_pro').set({date,site:'pro',...velden},{merge:true});
    res.json({ok:true});
  }catch{res.status(503).json({error:'Telling niet beschikbaar'})}
}
// Ontdek telt alleen startschermen en klikken op beschikbare tools.
const ontdekTools = {
  "t_zisa_s_rekenmix": "Zisa’s Rekenmix",
  "t_bundel_bewerkingen": "Bundel bewerkingen",
  "t_tempotoetsen": "Tempotoetsen",
  "t_bundel_getalinzicht": "Bundel getalinzicht",
  "t_werkblad_cijferen": "Werkblad cijferen",
  "t_geld_oefenen": "Geld oefenen",
  "t_bundel_meetkunde": "Bundel meetkunde",
  "t_reken_en_kleur": "Reken en kleur",
  "t_rekenweg": "Rekenweg",
  "t_rekenvierkant": "Rekenvierkant",
  "t_rekenpiramide": "Rekenpiramide",
  "t_rekendriehoek": "Rekendriehoek",
  "t_rekencirkel": "Rekencirkel",
  "t_rekenrooster": "Rekenrooster",
  "t_rekenspellen": "Rekenspellen",
  "t_loopspel": "Loopspel",
  "t_rekenavonturen": "Rekenavonturen",
  "t_verliefde_harten": "Verliefde harten",
  "t_mab_en_schema": "MAB en schema",
  "t_bundel_taalsystematiek": "Bundel taalsystematiek",
  "t_bundel_spelling": "Bundel spelling",
  "t_leesbooster": "Leesbooster",
  "t_zisa_lezen": "Zisa Lezen",
  "t_leeskaartjes_per_avi": "Leeskaartjes per AVI",
  "t_leesspel_eigen_woorden": "Leesspel – eigen woorden",
  "t_handschrift": "Handschrift",
  "t_woordzoeker": "Woordzoeker",
  "t_kruiswoordpuzzel": "Kruiswoordpuzzel",
  "t_geheime_boodschap": "Geheime boodschap",
  "t_lettercode": "Lettercode",
  "t_lettertetris": "Lettertetris",
  "t_galgje": "Galgje",
  "t_sudoku": "Sudoku",
  "t_zoek_de_verschillen": "Zoek de verschillen",
  "t_doolhof": "Doolhof",
  "t_pijlenpuzzel": "Pijlenpuzzel",
  "t_slangendoolhof": "Slangendoolhof",
  "t_hexagonaal_raster": "Hexagonaal raster",
  "t_schaduw": "Schaduw",
  "t_punttekening": "Punttekening",
  "t_pixelart": "Pixelart",
  "t_bouwplaten": "Bouwplaten",
  "t_coderen": "Coderen",
  "t_blokkenbouwsels": "Blokkenbouwsels",
  "t_pentomino_studio": "Pentomino Studio",
  "t_plattegrond": "Plattegrond",
  "t_zisa_muziekatelier": "Zisa Muziekatelier",
  "t_zisa_s_tekenwereld": "Zisa's tekenwereld",
  "t_bingo": "Bingo",
  "t_vier_op_een_rij": "Vier op een rij",
  "t_rad": "Rad",
  "t_qr_generator": "QR-generator",
  "t_zisa_spelen": "Zisa Spelen",
  "t_onze_wereldbol": "Onze wereldbol",
  "t_zon_en_planeten": "Zon en planeten",
  "t_bordklok": "Bordklok",
  "t_bundel_kloklezen": "Bundel kloklezen",
  "t_bundel_kalenders": "Bundel kalenders",
  "t_timer": "Timer",
  "t_stiltemeter": "Stiltemeter",
  "t_opvolging_huistaken": "Opvolging huistaken",
  "t_takenbord": "Takenbord",
  "t_planbord": "Planbord"
};
async function telOntdek(req,res) {
  const item=req.body.tel;
  if(req.get('origin')!=='https://tools.jufzisa.be'||Object.keys(req.body).length!==2||
     typeof item!=='string'||(item!=='start'&&!Object.hasOwn(ontdekTools,item))){
    res.status(400).json({error:'Ongeldige telling'});return;
  }
  const date=day();
  const velden=item==='start'?{ontdekStart:FieldValue.increment(1)}:
     {ontdekKlikken:{[item]:{naam:ontdekTools[item],aantal:FieldValue.increment(1)}}};
  try{
    await db.collection('zisa_traffic_days').doc(date+'_ontdek').set({date,site:'ontdek',...velden},{merge:true});
    res.json({ok:true});
  }catch{res.status(503).json({error:'Telling niet beschikbaar'})}
}
exports.recordZisaTraffic=onRequest(options,async(req,res)=>{
  if(req.method!=='POST'){res.status(405).json({error:'POST vereist'});return;}
  if(!origins.includes(req.get('origin'))){res.status(403).json({error:'Origin'});return;}
  if(req.body?.site==='ontdek'){
    // Negeer oude browsermeldingen zonder ze te registreren.
    if(!('tel' in req.body)&&req.body.visitor){res.json({ok:true,status:'retired'});return}
    return telOntdek(req,res);
  }
  if(req.body?.site==="pro"){
    // Oude, reeds geopende schermen sturen nog bezoekcodes. Niet opslaan of opnieuw proberen.
    if(!('tel' in req.body)&&req.body.visitor){res.json({ok:true,status:'retired'});return}
    return telPro(req,res);
  }
  const {site,visitor,visit,event,id,tool,test}=req.body||{};
  const uuid=/^[0-9a-f-]{36}$/i;
  if(!['ontdek','pro','demo','gratis'].includes(site)||!uuid.test(visitor)||!uuid.test(visit)||!uuid.test(id)||!['visit','tool'].includes(event)||(event==='tool'&&(typeof tool!=='string'||!tool.length||tool.length>100))){res.status(400).json({error:'Ongeldige meting'});return;}
  const date=day(),root=db.collection(test===true?'zisa_traffic_test_days':'zisa_traffic_days').doc(date+'_'+site);
  try{
    await db.runTransaction(async tx=>{
      const marker=root.collection('events').doc(hash(event==='visit'?'visit:'+visit:id));
      const unique=root.collection('browsers').doc(hash(visitor));
      const markerSnap=await tx.get(marker);
      const uniqueSnap=event==='visit'?await tx.get(unique):null;
      if(markerSnap.exists)return;
      tx.set(marker,{expiresAt:new Date(Date.now()+100*86400000)});
      tx.set(root,{date,site,updatedAt:FieldValue.serverTimestamp(),...(event==='visit'?{visits:FieldValue.increment(1),browsers:FieldValue.increment(uniqueSnap.exists?0:1)}:{})},{merge:true});
      if(event==='visit'&&!uniqueSnap.exists)tx.set(unique,{seen:true});
      if(event==='tool')tx.set(root.collection('tools').doc(hash(tool)),{name:tool,opens:FieldValue.increment(1)},{merge:true});
    });
    res.json({ok:true,status:test===true?'test-recorded':'recorded'});
  }catch(error){console.error('Traffic write failed',error.code);res.status(503).json({error:'Meting tijdelijk niet beschikbaar'});}
});
exports.readZisaTraffic=onRequest(options,async(req,res)=>{
  if(req.method!=='GET'){res.status(405).json({error:'GET vereist'});return;}
  try{
    const token=(req.get('authorization')||'').replace(/^Bearer /,'');
    const user=await getAuth(colleague).verifyIdToken(token);
    if(user.email?.toLowerCase()!=='isabel.rockele@bsdelinde.net'){res.status(403).json({error:'Alleen voor Isabel'});return;}
  }catch{res.status(401).json({error:'Meld opnieuw aan met je collega-account'});return;}
  const days=Math.min(90,Math.max(1,Number(req.query.days)||30));
  const start=new Date();start.setUTCDate(start.getUTCDate()-days+1);
  const since=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels'}).format(start);
  try{
    const snapshot=await db.collection('zisa_traffic_days').where('date','>=',since).get();
    const rows=await Promise.all(snapshot.docs.map(async doc=>({ ...doc.data(),tools:(await doc.ref.collection('tools').get()).docs.map(t=>t.data())})));
    res.set('Cache-Control','no-store');res.json({rows,today:day(),since});
  }catch{res.status(503).json({error:'Cijfers laden lukt momenteel niet'});}
});
