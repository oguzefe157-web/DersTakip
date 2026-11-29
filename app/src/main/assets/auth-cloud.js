import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const configured=!firebaseConfig.apiKey.startsWith('BURAYA');
const $=id=>document.getElementById(id);
let auth,dbCloud,uid=null,writeTimer;
function msg(t){$('authMessage').textContent=t}
function show(){ $('authBack').style.display='flex';msg(configured?'E-posta ve şifrenle giriş yap veya hesap oluştur.':'Önce firebase-config.js dosyasına Firebase bilgilerini eklemelisin.')}
$('accountBtn').onclick=show;$('authClose').onclick=()=> $('authBack').style.display='none';
async function authAction(register){if(!configured){msg('Firebase ayarları henüz eklenmemiş. Kurulum rehberini takip et.');return}
const email=$('authEmail').value.trim(),password=$('authPassword').value;
if(!email||password.length<6){msg('Geçerli e-posta ve en az 6 karakterli şifre gir.');return}
try{msg('İşleniyor…');if(register)await createUserWithEmailAndPassword(auth,email,password);else await signInWithEmailAndPassword(auth,email,password);msg('Başarılı!')}
catch(e){msg(e.code==='auth/email-already-in-use'?'Bu e-posta zaten kayıtlı. Giriş yap.':e.code==='auth/invalid-credential'?'E-posta veya şifre hatalı.':e.message)}
}
$('registerBtn').onclick=()=>authAction(true);$('loginBtn').onclick=()=>authAction(false);
$('logoutBtn').onclick=()=>signOut(auth);
window.cloudSave=(data)=>{if(!uid||!dbCloud)return;clearTimeout(writeTimer);writeTimer=setTimeout(()=>setDoc(doc(dbCloud,'users',uid,'private','study'),data).catch(e=>console.error('Cloud save error',e)),700)};
if(configured){
 const app=initializeApp(firebaseConfig);auth=getAuth(app);dbCloud=getFirestore(app);
 onAuthStateChanged(auth,async user=>{
  uid=user?.uid||null;
  $('accountStatus').textContent=user?'Hesap: '+user.email:'Hesap: giriş yapılmadı';
  $('accountBtn').style.display=user?'none':'inline-block';$('logoutBtn').style.display=user?'inline-block':'none';
  if(user){try{const snap=await getDoc(doc(dbCloud,'users',uid,'private','study'));if(snap.exists())window.setCloudData(snap.data());else window.cloudSave(JSON.parse(localStorage.getItem('dersTakip_v2_data')||'{}'));$('authBack').style.display='none'}catch(e){console.error(e);}}
 });
}
