// Match the existing free colleague login, without changing its permissions.
export async function teacherAccess() {
  if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return 'local-preview';
  await import('../../school-sessie.mjs');
  const sdk = 'https://www.gstatic.com/firebasejs/12.12.1/';
  const [{initializeApp,getApps}, {getAuth,onAuthStateChanged}] = await Promise.all([import(sdk+'firebase-app.js'), import(sdk+'firebase-auth.js')]);
  const config = {apiKey:'AIzaSyCYkB9CSNahs1UNv9pduNC7TTsj0LNNHSU',authDomain:'zisa-collegas.firebaseapp.com',projectId:'zisa-collegas',storageBucket:'zisa-collegas.firebasestorage.app',messagingSenderId:'1029178227426',appId:'1:1029178227426:web:cb21cf199072c44b30bcbb'};
  const app = getApps().find(app=>app.options.projectId===config.projectId) || initializeApp(config);
  const auth = getAuth(app);
  return new Promise((resolve,reject) => {
    let first = true;
    onAuthStateChanged(auth, user => {
      if (!user) {
        location.replace(new URL('../../login_collega.html',import.meta.url));
        reject(new Error('Meld je aan met je gratis collega-account.'));
      } else if (first) {first=false;resolve(user.uid);}
      else if (globalThis.zisaShopAccount && user.uid !== globalThis.zisaShopAccount) location.reload();
    }, reject);
  });
}
