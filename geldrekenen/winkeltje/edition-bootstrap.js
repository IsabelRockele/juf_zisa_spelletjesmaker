import {editionAccess} from './edition-access.js';
try {
 const edition=location.pathname.split('/')[1];
 if(!['ontdek','pro'].includes(edition))throw new Error('Onbekende versie.');
 globalThis.zisaShopEdition=edition;
 const pupil=new URLSearchParams(location.hash.slice(1)).has('les');
 globalThis.zisaShopAccount=pupil?null:await editionAccess(edition);
 await import('./app.js');
} catch(error){const box=document.querySelector('#app');box.textContent=error.message||'De winkel kan niet worden geopend.';}
