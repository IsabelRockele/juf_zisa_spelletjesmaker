// Alleen opmaak en selectie. Geen toegang tot Firebase of de maildienst.
const privacy = "https://tools.jufzisa.be/pro/privacy.html";
const contact = "zebrapost@jufzisa.be";
const escape = (s:string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");

export function schoolAccountNotice() {
  return `<p style="font:14px/1.5 Arial,sans-serif;color:#34535c">Je school gaf je e-mailadres door om je toegang te regelen.
  Ik gebruik het om je schoolaccount te beheren en je te helpen bij problemen.
  Lees de <a href="${privacy}">privacyverklaring van PRO</a>. Heb je een vraag of bezwaar?
  Mail me op <a href="mailto:${contact}">${contact}</a>.</p>`;
}

export function schoolLicense(data:Record<string,unknown>,id:string) {
  return String(data.source||"").trim().toLowerCase()==="school" ||
    !!String(data.schoolName||"").trim() || !!String(data.schoolContact||"").trim() ||
    [id,data.code,data.orderId].some(v=>/^(SCHL-|school-)/i.test(String(v||"")));
}

function message(subject:string,title:string,intro:string,details:string,url:string,label:string,school:boolean,stopUrl=""){
  const hello=school?"Beste,":"Dag!";
  const question=school?"Vragen over de schoollicenties?":"Vragen over je abonnement?";
  const sign=school?"Met vriendelijke groeten,":"Warme groeten,";
  const reason="Ik stuur je deze herinnering omdat je abonnement niet vanzelf doorloopt. Ik steun daarvoor op mijn gerechtvaardigd belang om je tijdig te verwittigen.";
  const optOut="Wil je deze herinneringen niet meer krijgen?";
  const text=[title,hello,intro,details,label+"\n"+url,...(school?[]:[reason,optOut+"\nAfmelden voor PRO-herinneringen\n"+stopUrl]),question+" "+contact,sign+"\nJuf Zisa","Privacyverklaring PRO\n"+privacy].join("\n\n");
  const html=`<div lang="nl" style="max-width:540px;margin:auto;padding:22px;background:#fffcf6;color:#153f41;font:16px/1.55 Arial,sans-serif;border:1px solid #e5dfd4;border-radius:20px">
    <div style="font-size:17px;font-weight:bold;color:#155955">🦓 &nbsp; Zisa Tools PRO</div>
    <h2 style="font-size:22px;line-height:1.3;margin:18px 0">${escape(title)}</h2>
    <p>${hello}</p>
    <p style="padding:14px 16px;background:#e2f2eb;border-radius:12px;font-weight:bold">${escape(intro)}</p>
    <p>${escape(details)}</p>
    <p style="margin:22px 0"><a style="display:inline-block;background:#155955;color:white;text-decoration:none;padding:11px 18px;font-weight:bold;border-radius:20px" href="${escape(url)}">${escape(label)}</a></p>
    ${school?"":`<p style="font-size:15px">${reason}</p>`}
    ${school?"":`<p>${optOut}<br><a style="color:#155955" href="${escape(stopUrl)}">Afmelden voor PRO-herinneringen</a></p>`}
    <p>${question} <a style="color:#155955;overflow-wrap:anywhere" href="mailto:${contact}">${contact}</a>.</p>
    <p>${sign}<br>Juf Zisa 🦓</p>
    <a style="font-size:14px;color:#155955" href="${privacy}">Privacyverklaring van PRO</a>
  </div>`;
  return {subject,html,text,attachments:[]};
}

export function personalReminder(end:Date,stopUrl:string){
  if(!stopUrl)throw Error("Geen afmeldlink");
  const date=end.toLocaleDateString("nl-BE",{timeZone:"Europe/Brussels",day:"numeric",month:"long",year:"numeric"});
  const day=end.toLocaleDateString("sv-SE",{timeZone:"Europe/Brussels"});
  return message("Zisa Tools PRO · Een bericht over je einddatum","Een bericht over je einddatum",
    "Je abonnement op Zisa Tools PRO loopt af op "+date+".",
    "Je kiest zelf of je wilt verlengen. Via de knop hieronder kun je je abonnement bekijken en eventueel verlengen. Als je niets doet, stopt je abonnement vanzelf.",
    "https://tools.jufzisa.be/pro/mijn-abonnement.html#einde="+day,"Mijn abonnement bekijken",false,stopUrl);
}

export function schoolReminder(days:7|30,name:string,url:string){
  const destination = new URL(url);
  const token = new URLSearchParams(destination.hash.slice(1)).get("token") || destination.searchParams.get("token");
  if(!name.trim()||!token?.trim())throw Error("Schoolgegevens ontbreken");
  return message("Zisa Tools PRO · Einddatum van de schoollicenties","De schoollicenties",
    "Voor "+name.trim()+" loopt over ongeveer "+days+" dagen minstens één PRO-licentie af.",
    "De licenties worden niet automatisch verlengd. De toegang via de betrokken licentie stopt op de einddatum. In het overzicht vindt u de einddatum per leerkracht. Bewaar deze persoonlijke link voor de schoolbeheerder.",
    url,"Bekijk de schoollicenties",true);
}
