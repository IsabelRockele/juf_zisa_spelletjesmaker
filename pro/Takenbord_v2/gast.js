if(location.protocol==='file:')throw Error('Open Start.html voor de proef');
// ── FIREBASE KLASBORD INTEGRATIE ─────────────────────────────────────────────

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA1svbzlhdjiiDMyRIgqQq1jSu_F8li3Bw",
  authDomain: "zisa-spelletjesmaker-pro.firebaseapp.com",
  projectId: "zisa-spelletjesmaker-pro",
  storageBucket: "zisa-spelletjesmaker-pro.firebasestorage.app",
  messagingSenderId: "828063957776",
  appId: "1:828063957776:web:8d8686b478846fe980db95"
};


(async()=>{
 const root=document.body;
 try{
 const id=location.hash.slice(1);
 if(!/^[a-f0-9]{48}$/.test(id))throw Error();
 const app=firebase.initializeApp(FIREBASE_CONFIG,'tijdelijk');
 const auth=app.auth();await auth.setPersistence(firebase.auth.Auth.Persistence.NONE);
 const {user}=await auth.signInAnonymously();
 await BordQR.join(app.firestore(),user.uid,id,root);
 }catch{root.textContent='Geen verbinding. Vraag de leerkracht om de huidige QR-code en scan opnieuw.'}
})();