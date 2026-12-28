/* A4-bladen van de werkbladbundel. Bewaar opgaven en antwoorden als paar.
   Alleen zelfstandige rijen zijn los bewerkbaar. Een woordbank, tabel,
   verhaal of puzzel met onderling afhankelijke delen blijft volledig. */
window.SpellingA4 = (() => {
  const rijen = [
    ".ov01-cel[data-woord]", ".ov02-rij", ".ov05-rij", ".ov06-zin-rij", ".ov06-uitbreiding-rij",
    ".ov07-cel", ".ov07-rij", ".ov09-basis-cel", ".ov09-kern-cel", ".ov09-uitbreiding-rij",
    ".ov10-kern-rij", ".ov10-ub-rij", ".ov11-kaart", ".ov11-zin", ".ov12-kaart",
    ".ov12-context", ".ov12-foutzin", ".ov13-zin", ".ov14-zin", ".ov15-kaart", ".ov15-zin",
    ".ov16-basisrij", ".ov16-zin", ".ov22-kaart", ".ov22-zin", ".ov22-mixlijst > div",
    ".ov27-zin", ".ov28-kaart", ".ov29-kaart", ".ov30-kaart", ".ov31-zin",
    ".ov32-kaart", ".ov35-kaart", ".ov38-rij", ".ov39-zin", ".ov41-kaart",
    ".ov42-foutkaart", ".ov43-zin", ".g2-ov01-kern-cel", ".g2-ov01-zin",
    ".to-invulrij", ".to-bedek tbody tr", ".to-afwijkend", ".to-prenten > div", ".to-zinrij", ".to-vraag", ".to-tekenzin",
    ".to-codewoorden > div", ".to-klanklijnen > div"
  ].join(",");
  const lijst = (el, selector) => [...el.querySelectorAll(selector)];
  const lees = html => {
    const bak = document.createElement("div");
    bak.innerHTML = html;
    return lijst(bak, ".werkblad");
  };

  function losseRijen(blad) {
    if (blad.querySelector(".to-bank") && !blad.matches('[data-oefenvorm="invulzin"]')) return [];
    if (blad.querySelector(".to-mix-blok,.ov40-bank:not(:has([data-bankwoord])),.ov22-woordbank,.ov15-woordbank,.ov32-woordbank")) return [];
    const regels = lijst(blad, rijen).filter(r => !r.parentElement.closest(rijen));
    for (const rij of regels) {
      const woord = rij.querySelector(".rij-verwijder-knop[data-woord]")?.dataset.woord;
      if (woord) rij.dataset.woord = woord;
    }
    return regels;
  }

  function paar(werk, antwoord) {
    const links = losseRijen(werk);
    const rechts = losseRijen(antwoord);
    const zelfde = links.length === rechts.length && links.every((r,i) =>
      r.classList[0] === rechts[i].classList[0] && r.dataset.woord === rechts[i].dataset.woord);
    const regels = zelfde ? links.map((r,i) => [r, rechts[i]]) : [];
    return { bronnen: [werk, antwoord], regels, actief: regels.map((_,i) => i), reserve: [] };
  }

  function maakBlad(deel, kant, selectie = deel.actief) {
    const blad = deel.bronnen[kant].cloneNode(true);
    blad.dataset.bundelA4 = "";
    const regels = losseRijen(blad);
    const gekozen = new Set(selectie);
    const bank = lijst(blad, ".ov06-bank-woord");
    if (deel.regels.length) {
      regels.forEach((rij, i) => {
        if (!gekozen.has(i)) {
          bank.find(w => w.textContent.trim() === rij.dataset.woord)?.remove();
          rij.remove();
        } else rij.dataset.a4Rij = i;
      });
      const woordbank = blad.querySelector(".to-bank");
      if (woordbank) woordbank.textContent = lijst(blad, ".to-invulrij").map(r => r.dataset.woord).reverse().join(" · ");
      const hoorbank = blad.querySelector(".ov40-bank");
      if (hoorbank) {
        const zichtbaar = new Set(lijst(blad,".ov43-zin").map(r => r.dataset.woord));
        const woorden = lijst(hoorbank,"[data-bankwoord]").filter(w => zichtbaar.has(w.dataset.bankwoord));
        hoorbank.replaceChildren(...woorden.flatMap((w,i) => i ? [" · ",w] : [w]));
      }
      // Verdeel prenten opnieuw zodat er geen gaten in het rooster vallen.
      const rooster = blad.querySelector(".ov01-rooster");
      if (rooster && regels.length) {
        const cellen = lijst(rooster, ".ov01-cel[data-woord]");
        lijst(rooster, ".ov01-rooster-rij").forEach(r => {
          r.replaceChildren(...cellen.splice(0, 3));
          if (!r.children.length) r.remove();
        });
      }
      lijst(blad, "[data-a4-rij]").forEach((rij, i) => {
        const nr = rij.querySelector(".ov06-nr, .g2-ov01-kern-nr, b");
        if (nr?.firstChild?.nodeType === 3) nr.firstChild.data = nr.firstChild.data.replace(/^\s*\d+\./, (deel.actief.indexOf(Number(rij.dataset.a4Rij)) + 1) + ".");
      });
    }
    lijst(blad, ".rij-verwijder-knop").forEach(k => k.remove());
    return blad;
  }

  // Splits bestaande verplichte paginaovergangen inclusief geneste verhaalblokken.
  function splits(blad) {
    const paginas = [blad];
    // De schrijfopdracht krijgt eigen ruimte, ook in het antwoordenboek.
    blad.querySelector(".ov14-herschrijf,.ov16-herschrijf")?.classList.add("pagina-break-voor");
    let grens;
    while ((grens = blad.querySelector(".pagina-break-voor"))) {
      grens.classList.remove("pagina-break-voor");
      const vervolg = blad.cloneNode(false);
      const bereik = document.createRange();
      bereik.setStartBefore(grens);
      bereik.setEnd(blad, blad.childNodes.length);
      vervolg.append(bereik.extractContents());
      if (!grens.textContent.trim() && !grens.children.length && !grens.matches("[data-a4-rij]")) grens.remove();
      const voet = vervolg.querySelector(".ov01-voettekst");
      if (voet) blad.append(voet.cloneNode(true));
      paginas.push(vervolg);
      blad = vervolg;
    }
    return paginas;
  }

  function bouw(item, kant) {
    const bak = document.createElement("div");
    item.a4.forEach((deel,i) => {
      // Alleen een expliciete paginaovergang in de oefening maakt een vervolgblad.
      splits(maakBlad(deel,kant)).forEach((blad,vel) => {
        blad.dataset.a4Deel = i;
        blad.dataset.vel = vel;
        plaatsExtra(blad, deel.extra?.[vel], kant, item);
        bak.append(blad);
      });
    });
    return bak.innerHTML;
  }

  // Dezelfde A4-binnenmaat voor pdf en voorbeeld. Een vaste opdracht die iets
  // te hoog is wordt proportioneel ingepast, zonder de voettekst te bedekken.
  function indeel(blad, marge) {
    const px = 96 / 25.4;
    const hoogte = (297 - 2 * marge - 3) * px;
    const papier = document.createElement("div");
    papier.className = "bundel-papier";
    papier.style.height = hoogte + "px";
    blad.replaceWith(papier);
    papier.append(blad);
    const voet = blad.querySelector(".ov01-voettekst,.g2-ov01-voettekst");
    if (voet) {
      papier.append(voet);
      voet.style.position = "absolute";
      voet.style.bottom = "0";
    }
    const ruimte = hoogte - (voet ? voet.offsetHeight + 10 : 0);
    blad.style.setProperty("min-height","0","important");
    blad.style.setProperty("height","auto","important");
    blad.style.setProperty("padding-bottom","0","important");
    const schaal = Math.min(1, ruimte / Math.max(1, blad.scrollHeight),
      papier.clientWidth / Math.max(1, blad.scrollWidth));
    blad.style.transformOrigin = "top center";
    blad.style.transform = "scale(" + schaal + ")";
    papier.dataset.schaal = schaal;
  }

  function meet(html, start=0) {
    const bak = document.createElement("div");
    bak.style.cssText = "position:absolute;left:-99999px;top:0;width:21cm;visibility:hidden";
    bak.innerHTML = html;
    window.zisaSpellingKop?.(bak,'preview',start);
    window.ZisaOpdracht?.prepare(bak);
    document.body.append(bak);
    try {
      window.SpellingSchrijflijnen?.tekenAlle(bak);
      window.SpellingPDF.groepeerRijen(bak);
      window.SpellingPDF.verdeelPaginas(bak);
      return [...bak.children];
    } finally { bak.remove(); }
  }
  function start(item, bundel) {
    if (item.categorie === "ov03" || item.categorie === "weekdictee") return;
    const werk = lees(item.html);
    if (!werk.length || werk.some(w => w.querySelector(".weekdictee-empty"))) return;
    const antwoorden = lees(bundel._renderItemHTML(item, true));
    if (werk.length !== antwoorden.length) return;
    item.a4 = werk.map((blad,i) => paar(blad, antwoorden[i]));
    // De twee vaste prentenbladen zijn afzonderlijk bewerkbaar.
    if (item.categorie === "g1-zelfzin") {
      item.a4 = item.a4.flatMap(deel => {
        if (deel.regels.length !== 6) return [deel];
        return [[0,1,2],[3,4,5]].map(ids => paar(maakBlad(deel,0,ids),maakBlad(deel,1,ids)));
      });
    }
    for (const deel of item.a4) {
      if (item.categorie === "g1-zelfzin") {
        continue;
      }
      // Neem de drukste van opgave en antwoord als grens voor één vel.
      let aantal = deel.actief.length;
      if (aantal > 1 && !deel.bronnen[0].querySelector(".pagina-break-voor")) {
        while (aantal > 2) {
          const past = [0,1].every(kant => {
            const papier = meet(maakBlad(deel,kant).outerHTML)[0];
            return Number(papier.dataset.schaal) >= 0.975;
          });
          if (past) break;
          deel.reserve.push(deel.actief.pop());
          aantal--;
        }
      }
    }
    for (const deel of item.a4) deel.startAantal = deel.actief.length;
    item.html = bouw(item,0);
  }

  // Gebruik bij losse woordrijen ook de rest van de oorspronkelijke selectie.
  // Een extra rij en haar oplossing worden samen gemaakt. De vorige blijven intact.
  const themaRijen = new Set(["g1-klankzin","g1-symbolen","g1-prenten","g1-invulzin","g1-bedek","g1-woordzin","g1-code","g1-buitenbeentje","g1-klinkers"]);
  function volgende(item, deel) {
    if (!["ov01","ov02","ov05","ov06","ov07","ov08","ov09","ov10","ov11","ov12","ov15","ov41","ov42","ov43","ov45"].includes(item.categorie)
        || (item.a4.length !== 1 && item.categorie !== "ov05") || !deel.regels.length
        || deel.bronnen[0].querySelector(".pagina-break-voor") || item.opties.ov06?.eigenZinnen) return [];
    const woorden = deel.regels.map(([r]) => r.dataset.woord);
    if (!woorden.every(Boolean)) return [];
    woorden.push(...lijst(deel.bronnen[0], ".ov06-bank-woord").map(el => el.textContent.trim()));
    const plaatjes = item.categorie === "ov01" || item.opties.ov02?.metPlaatje || deel.bronnen[0].querySelector(".ov05-plaatje,.ov02-plaatje");
    const pool = item.gekozenWoordenSnapshot.filter(w => !woorden.includes(w.tekst));
    return plaatjes && window.SpellingDedup ? window.SpellingDedup.filterMetAfbeelding(pool) : pool;
  }

  function extraRij(item, deel, bundel) {
    const rest = volgende(item,deel);
    if (!rest.length) return false;
    const proef = {...item, a4:null, gekozenWoordenSnapshot:rest, opties:structuredClone(item.opties)};
    const o = proef.opties[item.categorie];
    o.aantalWoorden = o.aantalZinnen = 1;
    o.extraRijen = true;
    delete o.woordVolgorde;
    const paarNieuw = [false,true].map(kant => {
      if (item.categorie === "ov05") {
        // De laatste woorden vormen op zichzelf vaak geen volledig klankpaar meer.
        const mod = window.SpellingModules.ov05;
        const titel = deel.bronnen[0].querySelector("h2")?.dataset.bewerkId;
        const paar = mod._detecteerParen(item.gekozenWoordenSnapshot).find(p => titel === "titel-"+item.niveau+"-"+p.id);
        const woord = paar && mod._filterWoordenVoorPaar(rest,paar)[0];
        if (!woord) return;
        const prent = !!deel.bronnen[0].querySelector(".ov05-plaatje");
        mod._seed = item.seed + deel.regels.length;
        const html = metSeed(item.seed, () => mod._renderEenBlad(item.niveau,[woord],paar,prent,o.lijntype,o.lijnhoogte,"",kant));
        return losseRijen(lees(html)[0])[0];
      }
      const blad = lees(bundel._renderItemHTML(proef,kant))[0];
      return blad && losseRijen(blad)[0];
    });
    const tekst = paarNieuw[0]?.dataset.woord;
    if (!tekst || tekst !== paarNieuw[1]?.dataset.woord || !rest.some(w => w.tekst === tekst)) return false;
    if (paarNieuw.some((rij,kant) => rij.classList[0] !== deel.regels.at(-1)[kant].classList[0])) return false;
    paarNieuw.forEach((rij,kant) => {
      const hoorbank = deel.bronnen[kant].querySelector(".ov40-bank");
      if (hoorbank) {
        const woord = lijst(rij.closest(".werkblad"),"[data-bankwoord]").find(w => w.dataset.bankwoord === tekst);
        if (woord) hoorbank.prepend(woord);
      }
      const bank = deel.bronnen[kant].querySelector(".ov06-bank-woorden");
      if (bank) {
        const woord = document.createElement("span");
        woord.className = "ov06-bank-woord";
        woord.textContent = tekst;
        bank.prepend(woord);
      }
      const laatste = deel.regels.at(-1)[kant];
      if (laatste.matches(".ov01-cel") && laatste.parentElement.children.length === 3) {
        const groep = laatste.parentElement.cloneNode(false);
        laatste.parentElement.after(groep);
        groep.append(rij);
      } else laatste.after(rij);
    });
    deel.reserve.push(deel.regels.length);
    deel.regels.push(paarNieuw);
    return true;
  }

  // Genereer steeds met dezelfde selectie en seed, zodat de klanken blijven afwisselen.
  function themaRij(item, deel, bundel) {
    const opties = structuredClone(item.opties);
    opties[item.categorie] = {...opties[item.categorie], extraRijen:true, aantalWoorden:deel.regels.length+1};
    const proef = {...item, a4:null, opties};
    const nieuw = [false,true].map(kant => losseRijen(lees(bundel._renderItemHTML(proef,kant))[0])[deel.regels.length]);
    const sleutel = rij => rij?.dataset.woord || rij?.dataset.reeks;
    if (!sleutel(nieuw[0]) || sleutel(nieuw[0]) !== sleutel(nieuw[1])) return false;
    nieuw.forEach((rij,kant) => deel.regels.at(-1)[kant].after(rij));
    deel.reserve.push(deel.regels.length);
    deel.regels.push(nieuw);
    return true;
  }

  function past(deel, item, selectie = deel.actief, vel = 0) {
    return [0,1].every(kant => {
      const blad = splits(maakBlad(deel,kant,selectie))[vel];
      if (!blad) return false;
      plaatsExtra(blad, deel.extra?.[vel], kant, item);
      return Number(meet(blad.outerHTML)[0].dataset.schaal) >= 0.975;
    });
  }

  function volgendeRij(item, deel, bundel) {
    if (!deel.reserve.length) {
      const maak = themaRijen.has(item.categorie) ? themaRij : extraRij;
      if (!maak(item,deel,bundel)) return "op";
    }
    const selectie = [...deel.actief,deel.reserve.at(-1)].sort((a,b) => a-b);
    const aantal = splits(maakBlad(deel,0,selectie)).length;
    if (aantal !== splits(maakBlad(deel,0)).length) return "vol";
    // Herstel ook een oorspronkelijk ingepast blad met grote vaste blokken.
    if (selectie.every(i => i < deel.startAantal) && !deel.extra?.some(r => r?.length)) return "past";
    for (let vel=0; vel<aantal; vel++) if (!past(deel,item,selectie,vel)) return "vol";
    return "past";
  }

  function verander(item, deel, id, bundel) {
    if (id === undefined) {
      if (!deel.reserve.length || volgendeRij(item,deel,bundel) !== "past") return;
      deel.actief.push(deel.reserve.pop());
      deel.actief.sort((a,b) => a-b);
    } else {
      if (deel.actief.length <= 1) return;
      deel.actief.splice(deel.actief.indexOf(id),1);
      deel.reserve.push(id);
    }
    item.html = bouw(item,0);
    bundel._renderPreview();
  }

  function knop(tekst, titel, actie) {
    const k = document.createElement("button");
    k.type = "button";
    k.textContent = tekst;
    k.title = titel;
    k.setAttribute("aria-label", titel);
    k.onclick = e => { e.stopPropagation(); actie(); };
    return k;
  }

  // Houd een eigen opdracht buiten de vaste puzzel, tekst of woordbank.
  function plaatsExtra(blad, opdrachten, kant, item) {
    if (!opdrachten?.length) return;
    const cfg = item.opties[item.categorie] || {};
    const voet = blad.querySelector(".ov01-voettekst,.g2-ov01-voettekst");
    for (const {vraag,antwoord} of opdrachten) {
      const blok = document.createElement("section");
      blok.className = "a4-extra";
      const titel = document.createElement("strong");
      titel.textContent = vraag;
      blok.append(titel);
      if (kant) {
        const oplossing = document.createElement("div");
        oplossing.textContent = antwoord || "Eigen antwoord.";
        blok.append(oplossing);
      } else {
        blok.insertAdjacentHTML("beforeend",window.SpellingSchrijflijnen.htmlCanvas(
          cfg.lijntype || "type3", cfg.lijnhoogte || "middel", 650));
      }
      if (voet) voet.before(blok);
      else blad.append(blok);
    }
  }

  function gekoppeldeKnoppen(balk,item,deel,bundel,teller) {
    const tel = d => d.bronnen[0].querySelectorAll(".to-kolommen .to-lijn,.to-verbind-woorden .to-lijn").length;
    const aantal = tel(deel);
    teller.textContent = aantal+" woorden op 1 A4";
    for (const stap of [-1,1]) {
      const n = aantal + stap;
      const opties = structuredClone(item.opties);
      opties[item.categorie] = {...opties[item.categorie],extraRijen:true,aantalWoorden:n};
      const proef = {...item,a4:null,opties};
      let nieuw;
      if (n >= (item.categorie === "g1-verbinden" ? 3 : 2) && n <= item.gekozenWoordenSnapshot.length) {
        const bronnen = [false,true].map(kant => lees(bundel._renderItemHTML(proef,kant))[0]);
        nieuw = paar(...bronnen);
        nieuw.extra = deel.extra;
      }
      const k = knop(stap>0?"+ 1 woord":"− 1 woord",stap>0?"Voeg een woord toe":"Verwijder het laatste woord",() => {
        item.a4[item.a4.indexOf(deel)] = nieuw;
        item.html = bouw(item,0);
        bundel._renderPreview();
      });
      k.disabled = !nieuw || tel(nieuw)!==n || (stap>0 && !past(nieuw,item));
      if (k.disabled && stap>0) k.title = nieuw && tel(nieuw)===n ? "Dit A4 is vol" : "Alle passende woorden zijn gebruikt";
      balk.append(k);
    }
  }

  function extraKeuze(wrap,item,deel,vel,bundel) {
    deel.extra ??= [];
    const opdrachten = deel.extra[vel] ??= [];
    const vernieuw = () => {
      item.html = bouw(item,0);
      bundel._renderPreview();
    };
    const rij = document.createElement("div");
    rij.className = "a4-aanvullen";
    // Controleer met de kortst mogelijke opdracht voor de leraar begint te typen.
    opdrachten.push({vraag:"…",antwoord:""});
    const ruimte = past(deel,item,deel.actief,vel);
    opdrachten.pop();
    const formulier = document.createElement("form");
    formulier.hidden = true;
    formulier.innerHTML = `<label>Opdracht<input name="vraag" required placeholder="Bijv. Schrijf een zin met het woord boom."></label>
      <label>Oplossing (optioneel)<input name="antwoord" placeholder="Eigen antwoord"></label>
      <button type="submit">Toevoegen</button><span role="status"></span>`;
    const open = knop("+ Eigen opdracht", "Voeg een opdracht met een schrijflijn toe op dit A4", () => {
      formulier.hidden = !formulier.hidden;
      open.textContent = formulier.hidden ? "+ Eigen opdracht" : "Annuleren";
      if (!formulier.hidden) formulier.elements.vraag.focus();
    });
    open.disabled = !ruimte;
    if (!ruimte) open.title = "Er past geen opdracht met een schrijflijn meer op dit A4.";
    formulier.onsubmit = e => {
      e.preventDefault();
      const vraag = formulier.elements.vraag.value.trim();
      if (!vraag) return;
      opdrachten.push({vraag,antwoord:formulier.elements.antwoord.value.trim()});
      if (!past(deel,item,deel.actief,vel)) {
        opdrachten.pop();
        formulier.querySelector("span").textContent = "Deze opdracht past niet meer op dit A4.";
        return;
      }
      vernieuw();
    };
    if (opdrachten.length) rij.append(knop("− Eigen opdracht","Verwijder de laatste eigen opdracht",() => {
      opdrachten.pop();
      vernieuw();
    }));
    rij.append(open,formulier);
    wrap.append(rij);
  }


  function toon(wrap,item,bundel) {
    const paginas = meet(bouw(item, bundel.toonOplossingenInPreview ? 1 : 0),bundel.items.indexOf(item));
    const wis = wrap.querySelector(".bundel-item-verwijder-knop");
    wrap.replaceChildren(wis);
    wrap.classList.add("letter-preview","bundel-voorbeeld");
    let vorige = -1;
    paginas.forEach((papier,n) => {
      const index = Number(papier.firstElementChild.dataset.a4Deel);
      const deel = item.a4[index];
      const aantal = deel.actief.length;
      if (vorige !== index) {
        const balk = document.createElement("div");
        balk.className = "letter-balk";
        const teller = document.createElement("strong");
        teller.setAttribute("role","status");
        const naam = deel.regels[0]?.[0].matches(".ov06-zin-rij,.ov13-zin,.ov14-zin,.ov16-zin,.ov27-zin,.ov31-zin,.ov39-zin,.ov43-zin,.to-tekenzin")
          ? ["zin","zinnen"] : item.categorie === "g1-invulzin" ? ["opdracht","opdrachten"] : deel.regels[0]?.[0].dataset.woord ? ["woord","woorden"] : ["opdracht","opdrachten"];
        const vellen = paginas.filter(p => Number(p.firstElementChild.dataset.a4Deel) === index).length;
        teller.textContent = (aantal ? aantal + " " + naam[Number(aantal !== 1)] + " op " : "") + vellen + (vellen === 1 ? " A4" : " A4’s");
        balk.append(teller);
        const gekoppeld = ["g1-sorteren","g1-verbinden"].includes(item.categorie);
        if (gekoppeld) gekoppeldeKnoppen(balk,item,deel,bundel,teller);
        const status = aantal ? volgendeRij(item,deel,bundel) : null;
        if (status && (aantal > 1 || status !== "op")) {
          const min = knop("− 1 " + naam[0], naam[0] === "woord" ? "Verwijder het laatste woord" : "Verwijder de laatste " + naam[0], () => verander(item,deel,deel.actief.at(-1),bundel));
          min.disabled = aantal === 1;
          const plus = knop("+ 1 " + naam[0], "Voeg een " + naam[0] + " toe", () => verander(item,deel,undefined,bundel));
          plus.disabled = status !== "past";
          if (status === "vol") plus.title = "Er past geen extra rij meer op dit A4.";
          else if (plus.disabled) plus.title = "Alle beschikbare " + naam[1] + " staan op dit blad";
          balk.append(min,plus);
        }
        wrap.append(balk);
        const tip = document.createElement("div");
        tip.className = "letter-tip";
        tip.textContent = gekoppeld ? "De woorddelen of kolommen en de oplossingen veranderen mee." : balk.children.length > 1
          ? "Klik op × om een " + naam[0] + " weg te halen." + (status === "vol" ? " Dit A4 is vol." : balk.lastChild.disabled ? " Alle beschikbare " + naam[1] + " zijn gebruikt." : "")
          : "Deze opdracht vormt één geheel.";
        wrap.append(tip);
      }
      vorige = index;
      if (paginas.length > 1) {
        const label = document.createElement("div");
        label.className = "letter-paginanummer";
        label.textContent = "Pagina " + (n+1) + " van " + paginas.length;
        wrap.append(label);
      }
      extraKeuze(wrap,item,deel,Number(papier.firstElementChild.dataset.vel),bundel);
      lijst(papier,"[data-a4-rij]").forEach(r => {
        if (aantal <= 1) return;
        const id = Number(r.dataset.a4Rij);
        const k = knop("×","Verwijder " + (r.dataset.woord || "opdracht " + (deel.actief.indexOf(id)+1)),
          () => verander(item,deel,id,bundel));
        k.className = "a4-verwijder";
        (r.matches("tr") ? r.lastElementChild : r).append(k);
      });
      const vel = document.createElement("div");
      vel.className = "letter-a4";
      vel.append(papier);
      wrap.append(vel);
    });
  }
  function vervangPrent(item,tekst,nieuw,bundel) {
    const deel = item.a4[0];
    const index = deel.actief.find(i => deel.regels[i][0].dataset.woord === tekst);
    if (index === undefined) return;
    const proef = {...item, a4:null, opties:structuredClone(item.opties), gekozenWoordenSnapshot:[nieuw]};
    proef.opties.ov01.woordVolgorde = [nieuw.tekst];
    const paarNieuw = [false,true].map(kant => lees(bundel._renderItemHTML(proef,kant))[0]?.querySelector(".ov01-cel"));
    if (!paarNieuw.every(r => r?.dataset.woord === nieuw.tekst)) return;
    paarNieuw.forEach((cel,kant) => deel.regels[index][kant].replaceWith(cel));
    deel.regels[index] = paarNieuw;
    deel.reserve = deel.reserve.filter(i => deel.regels[i][0].dataset.woord !== nieuw.tekst);
    item.html = bouw(item,0);
    bundel._renderPreview();
  }
  // Houd de keuzes per bundelblad gelijk, ook bij het maken van de oplossingen.
  let toestand = null;
  function metSeed(seed, render) {
    const vorige = toestand;
    toestand = seed;
    try { return render(); } finally { toestand = vorige; }
  }
  function lot() {
    if (toestand == null) return Math.random();
    toestand = (Math.imul(toestand,1664525) + 1013904223) >>> 0;
    return toestand / 4294967296;
  }
  return { start, toon, bouw, indeel, vervangPrent, metSeed, lot };
})();
