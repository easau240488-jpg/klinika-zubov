// Голос Капы: фразы записаны заранее и лежат пачками в voice/, по предложениям
import {NAME} from './content.js';import {ctx} from './snd.js';
let M=null,M_=null,tok=0,now=[];const packs={},buf={};
const man=()=>M??=fetch('voice/i.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(m=>(M_=m,m.k)).catch(e=>{M=null;throw e});
export const key=s=>{let h=0x811c9dc5,g=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=Math.imul(h^c,16777619);g=Math.imul(g^c,0x5bd1e995);g^=g>>>13}return((h>>>0).toString(36)+(g>>>0).toString(36))};
export const split=t=>(t.replace(/\s+/g,' ').match(/[^.!?…]+(?:[.!?…]+[»”)]*|$)/g)||[]).map(s=>s.trim()).filter(s=>/[а-яё0-9]/i.test(s));
const bare=s=>{if(!NAME)return s;s=s.replace(`, ${NAME}`,'');if(s.startsWith(NAME+', ')){s=s.slice(NAME.length+2);s=s[0].toUpperCase()+s.slice(1)}return s.replace(` ${NAME}`,'')};
const pack=n=>packs[n]??=fetch(`voice/${M_.p[n]}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete packs[n];throw e});
const get=(C,k,[n,o,l])=>buf[k]??=pack(n).then(b=>new Promise((y,x)=>C.decodeAudioData(b.slice(o,o+l),y,x))).catch(e=>{delete buf[k];throw e});
const ses=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}}; // iPad: речь слышна и в беззвучном режиме
export function quiet(){tok++;ses('auto');for(const s of now)try{s.onended=null;s.stop()}catch{}now=[];try{speechSynthesis.cancel()}catch{}}
export const warm=()=>man().catch(()=>{});
// запасной путь: голос самого устройства, если записи нет или она не загрузилась
function robot(t,end){if(!window.speechSynthesis)throw 0;const u=new SpeechSynthesisUtterance(t);u.lang='ru-RU';u.rate=1.12;const v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ru'));u.voice=v.find(v=>/yuri|юрий|dmitr|дмитр|pavel|павел|maxim|максим/i.test(v.name))||v[0]||null;u.onend=u.onerror=end;speechSynthesis.speak(u)}
export async function speak(t,end){quiet();const me=tok,C=ctx();let L;ses('playback');
 try{const m=await man();L=split(t).map(s=>{let k=key(s);if(!m[k])k=key(bare(s));if(!m[k])(window.__miss??=[]).push(s);return m[k]?[k,m[k]]:null});if(!C||L.some(x=>!x))throw 0;L=await Promise.all(L.map(([k,e])=>get(C,k,e)))}catch{if(me===tok)robot(t,end);return}
 if(me!==tok)return;if(C.state!=='running')try{await C.resume()}catch{}if(me!==tok)return;
 let at=C.currentTime+.04;L.forEach((b,i)=>{const s=C.createBufferSource();s.buffer=b;s.connect(C.destination);s.start(at);at+=b.duration+.16;now.push(s);if(i===L.length-1)s.onended=()=>{if(me===tok){now=[];ses('auto');end?.()}}})}
