// Alleen in dit tabblad. Firebase krijgt een willekeurig nummer, nooit de inhoud.
const nummers = new Map();
async function vingerafdruk(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2,'0')).join('');
}
export async function bladNummer(selectors, pages) {
  if (!selectors?.length || !crypto.subtle) return crypto.randomUUID();
  try {
    const roots = [...document.querySelectorAll(selectors.join(','))];
    if (!roots.length) return crypto.randomUUID();
    const delen = [pages];
    const beelden = [];
    for (const root of roots) {
      const kopie = root.cloneNode(true);
      kopie.querySelectorAll('button,script,style,.ontdek-download-status,.ontdek-watermark,.ontdek-page-status,.zt-actions,.editbar,.tp-status').forEach(el => el.remove());
      for (const el of kopie.querySelectorAll('[id],[tabindex],[aria-selected]')) {
        el.removeAttribute('id');
        el.removeAttribute('tabindex');
        el.removeAttribute('aria-selected');
      }
      delen.push(kopie.innerHTML);
      for (const canvas of root.matches('canvas') ? [root] : root.querySelectorAll('canvas')) {
        if (!canvas.width || !canvas.height) continue;
        beelden.push(new Promise(resolve => canvas.toBlob(resolve)).then(async blob => {
          if (!blob) throw Error('canvas');
          return vingerafdruk(await blob.arrayBuffer());
        }));
      }
    }
    const velden = document.querySelectorAll('input,textarea,select');
    for (const el of velden) {
      if (el.closest('dialog,.ontdek-auth-dialog,.zt-actions') ||
          ['password','email','hidden','button','submit','file'].includes(el.type)) continue;
      delen.push([el.value,el.checked]);
    }
    delen.push(await Promise.all(beelden));
    const sleutel = await vingerafdruk(new TextEncoder().encode(JSON.stringify(delen)));
    if (!nummers.has(sleutel)) nummers.set(sleutel,crypto.randomUUID());
    return nummers.get(sleutel);
  } catch {
    // Bij een onleesbaar voorbeeld blijft de gewone tegoedcontrole verplicht.
    return crypto.randomUUID();
  }
}
