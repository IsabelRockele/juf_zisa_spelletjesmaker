// Reuse each edition's existing account and licence checks.
export async function editionAccess(edition) {
 if(!['ontdek','pro'].includes(edition))throw new Error('Onbekende versie.');
 if(['localhost','127.0.0.1','[::1]'].includes(location.hostname))return 'local-preview';
 if(edition==='pro')return new Promise((resolve,reject)=>{
  let account=null;
  window.onProReady=({user})=>{if(account&&account!==user.uid){location.reload();return}account=user.uid;resolve(user.uid)};
  import('/pro/guard.js').catch(reject);
 });
 const {startOntdekAuth}=await import('/ontdek/ontdek-auth.js');
 return new Promise(resolve=>{
  let account=null;
  startOntdekAuth({onState:({user})=>{
   if(account&&account!==user?.uid){location.reload();return}
   if(user){account=user.uid;resolve(user.uid);return}
   const host=document.querySelector('#access')||document.querySelector('#app');
   const message=document.createElement('p');message.textContent='Meld je aan met je Ontdek-account om jouw winkeltje klaar te zetten en te bewaren.';
   const button=document.createElement('button');button.type='button';button.className='btn';button.textContent='Aanmelden of gratis account maken';button.onclick=()=>window.openOntdekAuth('aanmelden');
   host.replaceChildren(message,button);
  }});
 });
}
