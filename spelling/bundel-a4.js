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
    if (blad.querySelector(".to-mix-blok,.ov40-bank,.ov22-woordbank,.ov15-woordbank,.ov32-woordbank")) return [];
    return lijst(blad, rijen).filter(r => !r.parentElement.closest(rijen));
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
      const stap = deel.capaciteit || 1;
      for (let begin = 0; begin < Math.max(1, deel.actief.length); begin += stap) {
        const selectie = deel.actief.slice(begin, begin + stap);
        for (const blad of splits(maakBlad(deel, kant, selectie))) {
          blad.dataset.a4Deel = i;
          bak.append(blad);
        }
      }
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

  function meet(html) {
    const bak = document.createElement("div");
    bak.style.cssText = "position:absolute;left:-99999px;top:0;width:21cm;visibility:hidden";
    bak.innerHTML = html;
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
    for (const deel of item.a4) {
      // Alle zes de prenten behouden, met twee schrijflijnen per prent.
      if (deel.bronnen[0].matches('[data-oefenvorm="zelfzin"]') && deel.regels.length) {
        deel.capaciteit = 3;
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
      deel.capaciteit = aantal;
      if (deel.bronnen[0].querySelector(".ov02-rooster")) deel.capaciteit = Math.min(8, aantal);
      if (deel.bronnen[0].querySelector(".ov01-rooster")) deel.capaciteit = Math.max(aantal, Math.min(9, Math.ceil(aantal / 3) * 3));
    }
    item.html = bouw(item,0);
  }

  // Gebruik bij losse woordrijen ook de rest van de oorspronkelijke selectie.
  // Een extra rij en haar oplossing worden samen gemaakt. De vorige blijven intact.
  const themaRijen = new Set(["g1-klankzin","g1-symbolen","g1-prenten","g1-invulzin","g1-bedek"]);
  function volgende(item, deel) {
    if (!["ov01","ov02","ov05","ov06","ov07","ov08"].includes(item.categorie)
        || item.a4.length !== 1 || !deel.regels.length
        || deel.bronnen[0].querySelector(".ov06-woordbank,.pagina-break-voor")) return [];
    const woorden = deel.regels.map(([r]) => r.dataset.woord);
    if (!woorden.every(Boolean)) return [];
    const plaatjes = item.categorie === "ov01" || deel.bronnen[0].querySelector(".ov05-plaatje,.ov02-plaatje");
    return item.gekozenWoordenSnapshot.filter(w => !woorden.includes(w.tekst) && (!plaatjes || w.afbeelding));
  }

  function extraRij(item, deel, bundel) {
    const rest = volgende(item,deel);
    if (!rest.length) return false;
    const proef = {...item, a4:null, gekozenWoordenSnapshot:rest, opties:structuredClone(item.opties)};
    const o = proef.opties[item.categorie];
    o.aantalWoorden = o.aantalZinnen = 1;
    delete o.woordVolgorde;
    const paarNieuw = [false,true].map(kant => {
      const blad = lees(bundel._renderItemHTML(proef,kant))[0];
      return blad && losseRijen(blad)[0];
    });
    const tekst = paarNieuw[0]?.dataset.woord;
    if (!tekst || tekst !== paarNieuw[1]?.dataset.woord || !rest.some(w => w.tekst === tekst)) return false;
    paarNieuw.forEach((rij,kant) => {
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
  function volgendeThemaRij(item, deel, bundel) {
    if (!deel.reserve.length) {
      const opties = structuredClone(item.opties);
      opties[item.categorie] = {...opties[item.categorie], extraRijen:true, aantalWoorden:deel.regels.length+1};
      const proef = {...item, a4:null, opties};
      const nieuw = [false,true].map(kant => losseRijen(lees(bundel._renderItemHTML(proef,kant))[0])[deel.regels.length]);
      if (!nieuw[0]?.dataset.woord || nieuw[0].dataset.woord !== nieuw[1]?.dataset.woord) return "op";
      nieuw.forEach((rij,kant) => deel.regels.at(-1)[kant].after(rij));
      deel.reserve.push(deel.regels.length);
      deel.regels.push(nieuw);
    }
    const selectie = [...deel.actief,deel.reserve.at(-1)];
    return [0,1].every(kant => Number(meet(maakBlad(deel,kant,selectie).outerHTML)[0].dataset.schaal) >= 0.975)
      ? "past" : "vol";
  }

  function verander(item, deel, id, bundel) {
    if (id === undefined) {
      if (!deel.reserve.length && !extraRij(item,deel,bundel)) {
        alert("Er zijn geen andere passende woorden meer voor deze oefening.");
        return;
      }
      deel.actief.push(deel.reserve.pop());
      if (themaRijen.has(item.categorie)) deel.capaciteit = deel.actief.length;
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

  function toon(wrap,item,bundel) {
    const paginas = meet(bouw(item, bundel.toonOplossingenInPreview ? 1 : 0));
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
        const status = themaRijen.has(item.categorie) && aantal ? volgendeThemaRij(item,deel,bundel) : null;
        if (status || deel.regels.length > 1 || volgende(item,deel).length) {
          const min = knop("− 1 " + naam[0], naam[0] === "woord" ? "Verwijder het laatste woord" : "Verwijder de laatste " + naam[0], () => verander(item,deel,deel.actief.at(-1),bundel));
          min.disabled = aantal === 1;
          const plus = knop("+ 1 " + naam[0], "Voeg een " + naam[0] + " toe", () => verander(item,deel,undefined,bundel));
          plus.disabled = status ? status !== "past" : !deel.reserve.length && !volgende(item,deel).length;
          if (status === "vol") plus.title = "Er past geen extra rij meer op dit A4.";
          else if (plus.disabled) plus.title = "Alle beschikbare " + naam[1] + " staan op dit blad";
          balk.append(min,plus);
        }
        wrap.append(balk);
        const tip = document.createElement("div");
        tip.className = "letter-tip";
        tip.textContent = balk.children.length > 1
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
