export function setupBuyers(loadBuyers, loadInvoice) {
  const element = id => document.getElementById("kopers" + id);
  const panel = element("");
  const search = element("-zoek");
  const filter = element("-filter");
  const active = element("-geldig");
  const order = element("-sortering");
  const refresh = element("-vernieuw");
  const copy = element("-kopieer");
  const status = element("-status");
  const rows = element("-rijen");
  const year = element("-jaar");
  const combined = element("-samen");
  const month = element("-maand");
  const formatDate = date => date ? new Date(date).toLocaleDateString("nl-BE") : "—";
  let buyers = [];
  let visible = [];

  function render() {
    const query = search.value.trim().toLowerCase();
    const now = Date.now();
    for (const [button, field, plan] of [[year, "yearEnd", "jaar"], [month, "monthEnd", "maand"]]) {
      const count = buyers.filter(buyer => buyer[field] > now).length;
      button.textContent = count === 1 ? `1 geldig ${plan}abonnement` : `${count} geldige ${plan}abonnementen`;
    }
    const total = buyers.filter(buyer => matchesPlan(buyer, "combined", now)).length;
    combined.textContent = "Geldig PRO · jaar en maand samen (" + total + ")";
    for (const [button, field] of [[combined, "combined"], [year, "yearEnd"], [month, "monthEnd"]]) {
      button.setAttribute("aria-pressed", String(active.value === field && !query && !filter.value));
    }
    visible = buyers.filter(buyer => (!filter.value || buyer.labels.has(filter.value)) &&
      matchesPlan(buyer, active.value, now) &&
      `${buyer.name} ${buyer.email} ${buyer.purchases.filter(p=>p.proInvoice).map(p=>p.number).join(" ")}`.toLowerCase().includes(query));
    const direction = order.value === "oldest" ? 1 : -1;
    const expiry = buyer => {
      if (active.value === "yearEnd" || active.value === "monthEnd") return buyer[active.value];
      if (filter.value === "reading") return buyer.readingEnd;
      return buyer.proEnd || buyer.readingEnd;
    };
    visible.sort((a, b) => {
      const aEnd = expiry(a);
      const bEnd = expiry(b);
      if (!aEnd || !bEnd) return Number(!aEnd) - Number(!bEnd);
      return direction * (aEnd - bEnd);
    });
    rows.replaceChildren();
    for (const buyer of visible) {
      const row = rows.insertRow();
      const contact = row.insertCell();
      const link = document.createElement("a");
      link.href = "mailto:" + encodeURIComponent(buyer.email);
      link.textContent = buyer.email;
      if (buyer.name) contact.append(buyer.name, document.createElement("br"));
      contact.append(link);
      if (buyer.proReminderOff) {
        const badge=document.createElement("div");
        badge.style.cssText="margin-top:5px;color:#764209;background:#fff0d6;padding:4px 9px;border-radius:10px;font-size:14px;font-weight:bold";
        badge.textContent="Afgemeld voor PRO-herinneringen";
        contact.append(badge);
      }
      row.insertCell().textContent = buyer.summary;
      row.insertCell().textContent = formatDate(buyer.proEnd);
      row.insertCell().textContent = formatDate(buyer.readingEnd);
      const history = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = `${buyer.purchases.length} ${buyer.purchases.length === 1 ? "aankoop" : "aankopen"}`;
      const list = document.createElement("ul");
      for (const purchase of [...buyer.purchases].reverse()) {
        const item = document.createElement("li");
        item.textContent = [formatDate(purchase.date), purchase.product, purchase.number].filter(Boolean).join(" · ");
        invoiceButtons(item, purchase, buyer, loadInvoice);
        list.append(item);
      }
      history.append(summary, list);
      row.insertCell().append(history);
    }
    const skipped=visible.filter(b=>b.proReminderOff).length;
    copy.disabled = !visible.length || skipped===visible.length;
    copy.textContent = active.value === "combined" && !query && !filter.value
      ? "Kopieer geldige PRO-adressen voor BCC"
      : "Kopieer e-mailadressen voor BCC";
    status.textContent = `${visible.length} van ${buyers.length} kopers`;
    if(skipped) status.textContent += " · "+skipped+" afgemeld, overgeslagen bij BCC";
  }

  async function refreshBuyers() {
    if (refresh.disabled) return;
    refresh.disabled = search.disabled = filter.disabled = active.disabled = copy.disabled = combined.disabled = year.disabled = month.disabled = true;
    status.textContent = "Kopers ophalen…";
    try {
      const { data } = await loadBuyers();
      if(data.buyers.some(b=>typeof b.proReminderOff!=="boolean")) throw Error("Onbekende voorkeur");
      buyers = data.buyers.map(describeBuyer).sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email, "nl-BE"));
      render();
      combined.disabled = year.disabled = month.disabled = false;
      return true;
    } catch {
      buyers = [];
      render();
      status.textContent = "Het kopersoverzicht kon niet worden geladen. Controleer je beheerderstoegang of probeer opnieuw.";
    } finally {
      refresh.disabled = search.disabled = filter.disabled = active.disabled = false;
    }
  }

  const schools = document.getElementById("schoolabonnementen");
  const showBuyers = document.getElementById("toon-kopers");
  const showSchools = document.getElementById("toon-scholen");
  function showSection(buyersSelected) {
    panel.hidden = !buyersSelected;
    schools.hidden = buyersSelected;
    showBuyers.classList.toggle("active", buyersSelected);
    showSchools.classList.toggle("active", !buyersSelected);
    showBuyers.setAttribute("aria-pressed", String(buyersSelected));
    showSchools.setAttribute("aria-pressed", String(!buyersSelected));
    if (buyersSelected) refreshBuyers();
  }
  showBuyers.addEventListener("click", () => {
    history.replaceState(null, "", "#kopers");
    showSection(true);
  });
  showSchools.addEventListener("click", () => {
    history.replaceState(null, "", "#schoolabonnementen");
    showSection(false);
  });
  refresh.addEventListener("click", refreshBuyers);
  search.addEventListener("input", render);
  filter.addEventListener("change", () => {
    if (filter.value === "reading") active.value = "";
    render();
  });
  active.addEventListener("change", render);
  order.addEventListener("change", render);
  for (const [button, field] of [[combined, "combined"], [year, "yearEnd"], [month, "monthEnd"]]) {
    button.addEventListener("click", () => {
      active.value = field;
      filter.value = search.value = "";
      render();
    });
  }
  copy.addEventListener("click", async () => {
    if(!await refreshBuyers())return;
    try {
      const addresses = new Set(visible.filter(b=>!b.proReminderOff).map(buyer => buyer.email.trim().toLowerCase()).filter(Boolean));
      if(!addresses.size){status.textContent="Geen adressen gekopieerd. Gebruik geen eerdere BCC-lijst.";return}
      await navigator.clipboard.writeText([...addresses].join(", "));
      status.textContent = addresses.size === 1 ? "1 adres gekopieerd voor BCC." : addresses.size + " unieke adressen gekopieerd voor BCC.";
      if(visible.some(b=>b.proReminderOff))status.textContent+=" Afmeldingen overgeslagen.";
    } catch {
      status.textContent = "Kopiëren is niet gelukt. Probeer opnieuw.";
    }
  });
  if (document.getElementById("toon-ontdek")) setupOntdek(loadBuyers, showSection);
  else showSection(location.hash !== "#schoolabonnementen");
}

function matchesPlan(buyer, selection, now) {
  if (!selection) return true;
  if (selection === "combined") return buyer.yearEnd > now || buyer.monthEnd > now;
  if (selection === "yearEnd" || selection === "monthEnd") return buyer[selection] > now;
  const product = selection === "expiredYear" ? "Jaar" : "Maand";
  return buyer.proEnd <= now && buyer.purchases.some(purchase => purchase.product === product);
}

function describeBuyer(buyer) {
  buyer.purchases.sort((a, b) => a.date - b.date);
  const pro = buyer.purchases.filter(purchase => purchase.product !== "Zisa Lezen");
  const months = pro.filter(purchase => purchase.product === "Maand").length;
  const labels = new Set();
  if(buyer.proReminderOff)labels.add("no-reminder");
  const summary = [];
  if (buyer.purchases.length === 1) {
    labels.add("new");
    summary.push("Nieuwe koper");
  }
  if (pro.length) summary.push("Laatste Pro-aankoop: " + pro.at(-1).product);
  if (pro.some((purchase, index) => purchase.product === "Jaar" && pro[index - 1]?.product === "Jaar")) {
    labels.add("renewal");
    summary.push("Jaar verlengd");
  }
  if (months > 1) {
    labels.add("repeat");
    summary.push(`${months}× maand gekocht`);
  }
  if (pro.some((purchase, index) => purchase.product === "Jaar" && pro[index - 1]?.product === "Maand" &&
    pro[index - 1].date > 0 && pro[index - 1].date < purchase.date)) {
    labels.add("upgrade");
    summary.push("Van maand naar jaar");
  }
  if (buyer.purchases.length > pro.length) {
    labels.add("reading");
    summary.push("Zisa Lezen");
  }
  return { ...buyer, labels, summary: summary.join(" · ") };
}

function invoiceButtons(item, purchase, buyer, loadInvoice) {
  const ref = purchase.proInvoice;
  if (!ref || !loadInvoice || purchase.product === 'Zisa Lezen') return;
  const actions = document.createElement('div');
  actions.className = 'pdf-acties';
  const notice = document.createElement('div');
  notice.setAttribute('role','status');
  const buttons = [];
  function button(label, view) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.setAttribute('aria-label', label + ' ' + purchase.number);
    b.onclick = async () => {
      buttons.forEach(el => el.disabled = true);
      notice.textContent = 'Factuur ophalen…';
      try {
        const {data} = await loadInvoice({...ref, number: purchase.number, email: buyer.email});
        if (!item.isConnected || document.getElementById('kopers').hidden || !item.closest('details').open) return;
        const raw = atob(data.pdf);
        if (data.number !== purchase.number || !raw.startsWith('%PDF-')) throw Error('pdf');
        const pdf = new Blob([Uint8Array.from(raw, c => c.charCodeAt(0))], {type:'application/pdf'});
        const url = URL.createObjectURL(pdf);
        const save = document.createElement('a');
        save.download = 'Facturen_live_' + purchase.number.slice(0,4) + '_' + purchase.number + '.pdf';
        save.href = url;
        save.textContent = 'Factuur downloaden';
        if (!view) {
          document.body.append(save);
          save.click();
          save.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          notice.textContent = 'Download gestart.';
          return;
        }
        notice.textContent = '';
        const dialog = document.createElement('dialog');
        dialog.className = 'pdf-venster';
        const bar = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = 'Factuur ' + purchase.number;
        dialog.setAttribute('aria-label',heading.textContent);
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'Sluiten';
        close.onclick = () => dialog.close();
        const frame = document.createElement('iframe');
        frame.title = heading.textContent;
        frame.src = url + '#view=FitH&navpanes=0';
        bar.append(heading,save,close);
        dialog.append(bar,frame);
        document.body.append(dialog);
        const hide = () => dialog.close();
        dialog.onclose = () => {
          window.removeEventListener('pagehide',hide);
          dialog.remove();
          URL.revokeObjectURL(url);
        };
        window.addEventListener('pagehide',hide);
        dialog.showModal();
        close.focus();
      } catch {
        notice.textContent = 'Factuur niet beschikbaar. Vernieuw het overzicht of meld je opnieuw aan.';
      } finally {
        if (notice.textContent === 'Factuur ophalen…') notice.textContent = '';
        buttons.forEach(el => el.disabled = false);
      }
    };
    buttons.push(b);
    actions.append(b);
  }
  button('Factuur bekijken',true);
  button('Factuur downloaden',false);
  item.append(actions,notice);
}


function setupOntdek(loadBuyers, showSection) {
  const section=document.getElementById('ontdek-statistieken');
  const button=document.getElementById('toon-ontdek');
  const $=name=>section.querySelector('[data-stat="'+name+'"]');
  const date=$('datum'), metric=$('keuze');
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const day=ms=>fmt.format(ms).slice(0,10);
  const shift=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*86400000).toISOString().slice(0,10);
  const label=d=>d.split('-').reverse().join('/');
  let data,days,today,loading=false;
  function show(selected) {
    section.hidden=!selected;
    button.setAttribute('aria-pressed',String(selected));
    if(!selected)return;
    for(const id of ['kopers','schoolabonnementen'])document.getElementById(id).hidden=true;
    for(const id of ['toon-kopers','toon-scholen']){
      document.getElementById(id).setAttribute('aria-pressed','false');
      document.getElementById(id).classList.remove('active');
    }
    history.replaceState(null,'','#ontdek-statistieken');
    if(!data||Date.now()-data.asOf>60000)refresh();
  }
  function draw(){
    if(!data||!date.value||!date.validity.valid)return;
    const d=date.value, idx=Number(metric.value);
    const start=day(data.started);
    const count=(key,j)=>days[key]?.total[j]||0;
    const known=key=>idx!==0||key>=start;
    const val=key=>known(key)?count(key,idx):'–';
    const monday=shift(today,-((new Date(today+'T12:00Z').getUTCDay()+6)%7));
    const sum=(j,from='')=>Object.keys(days).reduce((a,k)=>a+(k>=from?count(k,j):0),0);
    $('today').textContent=count(today,0);
    $('yesterday').textContent=shift(today,-1)<start?'–':count(shift(today,-1),0);
    $('week').textContent=sum(0,monday);
    $('registrations').textContent=sum(0);
    $('trials').textContent=sum(1);
    $('paid').textContent=sum(2);
    $('next').disabled=d>=today;
    $('dayTitle').textContent=label(d)+' · '+metric.selectedOptions[0].textContent+' ('+val(d)+')';
    const week=Array.from({length:7},(_,i)=>shift(d,i-6));
    const max=Math.max(1,...week.map(k=>count(k,idx)));
    $('days').replaceChildren(...week.map(k=>{
      const b=document.createElement('button');
      b.type='button'; b.setAttribute('aria-pressed',String(k===d));
      b.setAttribute('aria-label',label(k)+' · '+(known(k)?val(k):'geen meting'));
      const bar=document.createElement('span'),number=document.createElement('b');
      number.textContent=val(k);
      bar.style.height=(count(k,idx)*76/max+3)+'px';
      b.append(number,bar,label(k).slice(0,5));
      b.onclick=()=>{date.value=k;draw()};
      return b;
    }));
    const current=Number(fmt.format(data.asOf).slice(11,13));
    const firstHour=Number(fmt.format(data.started).slice(11,13));
    $('hours').replaceChildren(...Array.from({length:24},(_,h)=>{
      const cell=document.createElement('div'),num=document.createElement('b');
      const n=days[d]?.hours[h]?.[idx]||0;
      const available=known(d)&&!(d===today&&h>current)&&!(idx===0&&d===start&&h<firstHour);
      num.textContent=available?n:'–';if(n)cell.className='has-count';
      cell.append(String(h).padStart(2,'0')+' u',num);
      return cell;
    }));
  }
  async function refresh(){
    if(loading)return;
    loading=true;$('refresh').disabled=true;$('status').textContent='Cijfers ophalen…';
    try{
      const answer=(await loadBuyers({ontdekStats:true})).data;
      if(!answer?.hours||!answer.asOf||!answer.started)throw Error();
      const next={};
      for(const [key,counts] of Object.entries(answer.hours)){
        const time=fmt.format(Date.parse(key+':00:00Z')),d=time.slice(0,10),h=Number(time.slice(11,13));
        const bucket=next[d]||={total:[0,0,0],hours:{}};
        bucket.hours[h]||=[0,0,0];
        counts.forEach((v,i)=>{bucket.total[i]+=v;bucket.hours[h][i]+=v});
      }
      days=next;data=answer;
      const follow=!date.value||date.value===today;
      today=day(data.asOf);date.max=today;if(follow)date.value=today;
      $('status').textContent='Bijgewerkt om '+fmt.format(data.asOf).slice(11)+' · Belgische tijd';
      $('start').textContent=label(day(data.started));
      $('body').hidden=false;draw();
    }catch{
      $('status').textContent='Cijfers niet opgehaald. Probeer opnieuw via Vernieuwen.';
      $('body').hidden=true;data=null;
    }finally{loading=false;$('refresh').disabled=false}
  }
  $('refresh').onclick=refresh;
  $('prev').onclick=()=>{date.value=shift(date.value||today,-1);draw()};
  $('next').onclick=()=>{date.value=shift(date.value||today,1);draw()};
  $('now').onclick=()=>{date.value=today;draw()};
  date.onchange=()=>{if(!date.value||!date.validity.valid)date.value=today;draw()};
  metric.onchange=draw;
  button.onclick=()=>show(true);
  for(const id of ['toon-kopers','toon-scholen'])document.getElementById(id).addEventListener('click',()=>show(false));
  if(location.hash==='#ontdek-statistieken')show(true);else showSection(location.hash!=='#schoolabonnementen');
}
