import {catalog, themes} from './themes.js';
import {validProducts, validExercise} from './logic.js';

const fields = ['name', 'category', 'euro', 'cent', 'mixed', 'image'];
const base = new Map(catalog.map(p => [p.id, p]));
const fail = () => { throw new Error('Deze oefenlink is niet geldig. Vraag je leerkracht om een nieuwe QR.'); };

// A shared lesson contains a snapshot, never an owner id, login token or edit key.
export function encodeLesson(shop, products, exercise) {
  if (!Object.hasOwn(themes,shop.theme) || !exercise || !validExercise(exercise) || !validProducts(products)) fail();
  const chosen = products.filter(p => p.theme === shop.theme);
  if (!chosen.length) throw new Error('Laat minstens één product in de gekozen winkel staan.');
  const edits = chosen.flatMap(p => {
    const original = base.get(p.id);
    const delta = Object.fromEntries(fields.filter(k => p[k] !== original?.[k]).map(k => [k, p[k]]));
    if (!Object.keys(delta).length) return [];
    if (delta.image && !/^https:\/\//.test(delta.image)) {
      throw new Error('Deze winkel bevat een eigen geüploade prent. Gebruik voor delen een rechtstreekse HTTPS-afbeeldingslink; je oorspronkelijke upload blijft lokaal bewaard.');
    }
    return [{id: p.id, ...delta}];
  });
  const kept = new Set(chosen.map(p => p.id));
  const removed = catalog.filter(p => p.theme === shop.theme && !kept.has(p.id)).map(p => p.id);
  const snapshot = {v: 1, theme: shop.theme, method: shop.shoppingMode, name: shop.name, exercise, edits, removed};
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}

export function decodeLesson(encoded) {
  if (typeof encoded !== 'string' || encoded.length > 20000 || !/^[\w-]+$/.test(encoded)) fail();
  let d;
  try { d = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0)))); }
  catch { fail(); }
  if (!d || d.v !== 1 || !Object.hasOwn(themes,d.theme) || !['scan','click'].includes(d.method) || typeof d.name !== 'string' || d.name.length > 60 || !d.exercise || !validExercise(d.exercise) || !Array.isArray(d.edits) || !Array.isArray(d.removed) || d.edits.length > 300 || d.removed.length > 187) fail();
  const products = new Map(catalog.filter(p => p.theme === d.theme && !d.removed.includes(p.id)).map(p => [p.id, {...p}]));
  const ids = new Set();
  for (const edit of d.edits) {
    if (!edit || typeof edit.id !== 'string' || ids.has(edit.id) || Object.keys(edit).some(k => !['id', ...fields].includes(k))) fail();
    if (base.has(edit.id) && base.get(edit.id).theme !== d.theme) fail();
    if (edit.image !== undefined && (typeof edit.image !== 'string' || !/^https:\/\//.test(edit.image))) fail();
    ids.add(edit.id);
    products.set(edit.id, {...products.get(edit.id), ...edit, theme: d.theme});
  }
  const list = [...products.values()];
  if (!validProducts(list)) fail();
  return {shop: {name:d.name, theme:d.theme, shoppingMode:d.method, exercise:d.exercise, id:null, catalogVersion:6}, products:list};
}
