const K='__fakefs';const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};const save=d=>localStorage.setItem(K,JSON.stringify(d));
const me=()=>{try{return JSON.parse(localStorage.getItem('__fakeuser'))}catch(e){return null}};
const OWNER=()=>localStorage.getItem('__owner')||'dono@gmail.com';
const OLD=()=>localStorage.getItem('__oldrules')==='1';
let CTX={};
function allowed(path,op,val){const u=me();if(!u)return false;const em=u.email.toLowerCase(),dono=em===OWNER(),d=load(),lib=dono||!!d['acesso/'+em];const w=op!=='read';const parts=path.split('/');
 if(OLD()){if(path.startsWith('acesso/'))return w?dono:(dono||path==='acesso/'+em);if(path.startsWith('livros/'))return w?dono:lib;if(path.startsWith('users/'))return lib&&parts[1]===u.uid;return false}
 if(path.startsWith('acesso/'))return w?(dono||(op==='delete'&&path==='acesso/'+em)):(dono||path==='acesso/'+em);
 if(path.startsWith('pedidos/')){if(!w)return dono||path==='pedidos/'+em;if(op==='create')return path==='pedidos/'+em&&val&&val.status==='pendente';return dono||(op==='delete'&&path==='pedidos/'+em)}
 if(path.startsWith('livros/'))return w?dono:lib;
 if(path.startsWith('users/'))return parts[1]===u.uid;
 if(path.startsWith('uso/')){if(!w)return dono||parts[1]===u.uid;if(op==='delete')return dono||parts[1]===u.uid;return parts[1]===u.uid}
 if(path==='config/vagas'&&op==='update'&&!dono){const B=CTX.before||d,F2=CTX.after||Object.assign({},d,{[path]:val}),o0=B[path]||{},n=val||{},mv='vagas/'+u.uid;
  if(Object.keys(n).some(k=>k!=='usadas'&&k!=='max')||n.max!==o0.max)return false;
  if(n.usadas===(o0.usadas||0)+1)return n.usadas<=o0.max&&!B[mv]&&!!F2[mv];
  if(n.usadas===(o0.usadas||0)-1)return n.usadas>=0&&!!B[mv]&&!F2[mv];return false}
 if(path.startsWith('config/'))return w?dono:true;
 if(path.startsWith('vagas/')){const B=CTX.before||d,F2=CTX.after||d,c0=(B['config/vagas']||{}).usadas,c1=(F2['config/vagas']||{}).usadas;
  if(op==='read')return dono||parts[1]===u.uid;if(op==='list')return dono;
  if(op==='create')return parts[1]===u.uid&&c1===c0+1;if(op==='delete')return dono||(parts[1]===u.uid&&c1===c0-1);return false}
 if(path.startsWith('saidas/'))return w?(op==='create'||dono):dono;
 if(path.startsWith('nomes/')){if(!w)return true;if(op==='create')return val&&val.uid===u.uid&&/^[a-z0-9._]{3,20}$/.test(parts[1]);if(op==='delete')return dono||(d[path]&&d[path].uid===u.uid);return false}
 return false}
const deny=()=>{const e=new Error('denied');e.code='permission-denied';return e};
const SNAP=[];const fire=()=>setTimeout(()=>SNAP.forEach(s=>{const v=load()[s.path];const ex=v!==undefined;if(ex!==s.last){s.last=ex;s.f({exists:()=>ex,data:()=>v})}}),10);
window.addEventListener('storage',fire);
export function initializeFirestore(){return {}}
export function getFirestore(){return {}}
export function persistentLocalCache(){return {}}
export function persistentMultipleTabManager(){return {}}
export function doc(a,p){if(a&&a.col&&p===undefined)return {path:a.path+'/auto'+Date.now()+(AUTOID++)};return {path:p}}
export function collection(fs,p){return {path:p,col:true}}
let AUTOID=0;
export function serverTimestamp(){return {__t:'ts'}}
export function increment(n){return {__t:'inc',n}}
export function deleteField(){return {__t:'del'}}
export function arrayUnion(...a){return {__t:'au',a}}
function apply(old,v,merge){const out=merge&&old&&typeof old==='object'?Object.assign({},old):{};
 for(const k in v){const x=v[k];if(x&&x.__t==='ts')out[k]=Date.now();else if(x&&x.__t==='inc')out[k]=(typeof out[k]==='number'?out[k]:0)+x.n;else if(x&&x.__t==='del')delete out[k];else if(x&&x.__t==='au'){out[k]=(Array.isArray(out[k])?out[k]:[]).concat(x.a)}
  else if(x&&typeof x==='object'&&!Array.isArray(x)&&merge)out[k]=apply(out[k],x,true);else if(x&&typeof x==='object'&&!Array.isArray(x))out[k]=apply({},x,false);else out[k]=x}return out}
export async function getDoc(r){if(!allowed(r.path,'read'))throw deny();const v=load()[r.path];return {exists:()=>v!==undefined,data:()=>v,id:r.path.split('/').pop()}}
export async function setDoc(r,v,o){const d=load();const ex=d[r.path]!==undefined;const nv=apply(d[r.path],v,o&&o.merge);if(!allowed(r.path,ex?'update':'create',nv))throw deny();d[r.path]=nv;save(d);fire()}
export async function updateDoc(r,v){const d=load();if(d[r.path]===undefined){const e=new Error('nf');e.code='not-found';throw e}if(!allowed(r.path,'update'))throw deny();d[r.path]=apply(d[r.path],v,true);save(d);fire()}
export async function deleteDoc(r){if(!allowed(r.path,'delete'))throw deny();const d=load();delete d[r.path];save(d);fire()}
export function onSnapshot(r,f,err){if(!allowed(r.path,'read')){err&&err(deny());return()=>{}}const s={path:r.path,f,last:load()[r.path]!==undefined};SNAP.push(s);return()=>{}}
export async function getDocs(c){if(!allowed(c.path+'/x',c.path==='vagas'?'list':'read'))throw deny();const d=load(),pre=c.path+'/',out=[];
 for(const k in d)if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))out.push({id:k.slice(pre.length),data:()=>d[k]});return {forEach:f=>out.forEach(f),docs:out}}

export function writeBatch(){const ops=[];const b={set(r,v,o){ops.push(['set',r.path,v,o]);return b},update(r,v){ops.push(['update',r.path,v]);return b},delete(r){ops.push(['delete',r.path]);return b},
 async commit(){const before=load(),after=JSON.parse(JSON.stringify(before)),chk=[];
  for(const [k,p,v,o] of ops){if(k==='delete'){chk.push([p,'delete']);delete after[p]}else if(k==='update'){if(after[p]===undefined){const e=new Error('nf');e.code='not-found';throw e}after[p]=apply(after[p],v,true);chk.push([p,'update',after[p]])}else{const ex=after[p]!==undefined;after[p]=apply(after[p],v,o&&o.merge);chk.push([p,ex?'update':'create',after[p]])}}
  CTX={before,after};try{for(const [p,op,val] of chk)if(!allowed(p,op,val))throw deny()}finally{CTX={}}
  save(after);fire()}};return b}
