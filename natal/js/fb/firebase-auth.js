const L=[];const wrap=u=>u&&Object.assign({displayName:u.name||'',getIdToken:async()=>'tok-'+u.email},u);const cur=()=>{try{return wrap(JSON.parse(localStorage.getItem('__fakeuser')))}catch(e){return null}};
export function getAuth(){return {}}
export class GoogleAuthProvider{setCustomParameters(){}}
export async function signInWithPopup(a,p){const u=JSON.parse(localStorage.getItem('__nextuser')||'{"uid":"U1","email":"dono@gmail.com"}');localStorage.setItem('__fakeuser',JSON.stringify(u));L.forEach(f=>f(wrap(u)));return {user:wrap(u)}}
export async function signInWithRedirect(){}
export async function getRedirectResult(){return null}
export function onAuthStateChanged(a,f){L.push(f);setTimeout(()=>f(cur()),50);return()=>{}}
export async function signOut(){localStorage.removeItem('__fakeuser');L.forEach(f=>f(null))}

export async function deleteUser(u){localStorage.setItem('__deleted',u.uid);localStorage.removeItem('__fakeuser')}
export async function reauthenticateWithPopup(){}
