import {teacherAccess} from './teacher-access.js';
try {
  const pupil = new URLSearchParams(location.hash.slice(1)).has('les');
  globalThis.zisaShopAccount = pupil ? null : await teacherAccess();
  await import('./app.js');
} catch (error) {
  const app = document.querySelector('#app');
  app.replaceChildren();
  const box = document.createElement('p');
  box.className = 'store-info'; box.textContent = error.message || 'De winkel kan niet worden geopend.';
  app.append(box);
}
