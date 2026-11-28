/* ===== iReal Pro-import voor het Analyse-lab (Tonal Map Trainer) =====
   Laadt NA het hoofdscript: <script src="ireal-import.js"></script> vlak voor </body>.
   Leest irealb:// en irealbook:// links uit .html/.txt-bestanden of uit geplakte tekst. */
(()=>{
const PFX='1r34LbKcu7',KP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},LS='tmt_ireal',BASE=SONGS.length;

/* --- toonsoort: mineur -> relatieve majeur (de app denkt in majeurtoonsoorten) --- */
function keyName(k){const m=(k||'C').trim().match(/^([A-G])([#b]?)([-m]?)/);if(!m)return'C';
 let pc=KP[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)+(m[3]?3:0);return NC[(pc+12)%12]}

/* --- iReal Pro-codering ongedaan maken --- */
function scr(s){const a=s.split('');for(let i=0;i<5;i++){a[49-i]=s[i];a[i]=s[49-i]}
 for(let i=10;i<24;i++){a[49-i]=s[i];a[i]=s[49-i]}return a.join('')}
function unscr(s){let r='';while(s.length>50){const p=s.slice(0,50);s=s.slice(50);r+=s.length<2?p:scr(p)}return r+s}

/* --- akkoord omzetten naar de notatie die parse() van de app begrijpt --- */
function norm(x){x=x.replace(/\/[A-G][#b]?$/,'');const m=x.match(/^([A-G][#b]?)(.*)$/);if(!m)return null;
 const q=m[2].replace(/\^/g,'maj').replace(/h7?/g,'m7b5').replace(/-/g,'m').replace(/o/g,'dim').replace(/\+/g,'aug');
 const c=m[1]+q;return parse(c,0)?c:null}

/* --- akkoordtekst -> maten (arrays van akkoorden) --- */
function bars(raw){
 let s=raw.replace(/<[^>]*>/g,' ').replace(/\*[A-Za-z]/g,' ').replace(/T\d\d/g,' ').replace(/N\d/g,' ')
  .replace(/\([^)]*\)/g,' ').replace(/[QSUYW]/g,' ').replace(/[\[\]{}Z]/g,'|')
  .replace(/(^|[\s,|])[slf]+(?=[A-Gnxrp])/g,'$1');
 const out=[];let prev=[];
 s.split('|').forEach(b=>{let c=[],last=null;
  b.split(/[\s,]+/).filter(Boolean).forEach(t=>{
   if(t=='x'||t=='r')c=prev.slice();
   else if(t=='p'){if(last)c.push(last)}
   else if(t[0]=='n'){}
   else{const ch=norm(t);if(ch){c.push(ch);last=ch}}});
  c=c.filter((x,j)=>j==0||x!=c[j-1]);
  if(c.length){out.push(c);prev=c}});
 return out}

/* --- links en nummers uit tekst --- */
const links=t=>t.replace(/&amp;/g,'&').match(/irealb(?:ook)?:\/\/[^\s"'<>]+/gi)||[];
function songs(url){let u=url;try{u=decodeURIComponent(url)}catch(e){}
 u=u.replace(/^irealb(?:ook)?:\/\//i,'');const res=[];
 u.split('===').forEach(sg=>{const p=sg.split('=');if(p.length<5)return;
  const ix=p.findIndex(x=>x.startsWith(PFX));let m,ky,st;
  if(ix>=0)m=unscr(p[ix].slice(10)).replace(/XyQ/g,'   ').replace(/Kcl/g,'| x').replace(/LZ/g,' |');
  else m=p.slice(4).sort((a,b)=>b.length-a.length)[0];
  const end=ix>=0?ix:p.length;
  ky=p[ix>=2?ix-2:3];
  if(!/^[A-G][#b]?-?$/.test((ky||'').trim()))ky=p.slice(1,end).reverse().find(x=>/^[A-G][#b]?-?$/.test(x.trim()));
  st=ix>=3?p[ix-3]:p[2];
  res.push({title:p[0].trim()||'Zonder titel',style:(st||'').trim(),key:ky,music:m})});
 return res}

/* --- opslaan (alleen op dit toestel) --- */
const saved=()=>{try{return JSON.parse(localStorage.getItem(LS))||[]}catch(e){return[]}};
const store=a=>{try{localStorage.setItem(LS,JSON.stringify(a))}catch(e){}};

function imp(text){
 const L=links(text);let n=0,bad=0,first=-1;const sv=saved();
 L.forEach(u=>songs(u).forEach(s=>{const b=bars(s.music||'');
  if(!b.length){bad++;return}
  const e=[s.title,s.style||'iReal',keyName(s.key),b.map(x=>x.join(' ')).join('|'),(s.key||'C').trim().replace(/-$/,'m')];
  SONGS.push(e);sv.push(e);n++;if(first<0)first=SONGS.length-1}));
 store(sv);
 if(first>=0){S.si=first;loadSong(first);S.ck=0}
 S.irm=!L.length?'Geen iReal Pro-link (irealb://…) gevonden in dit bestand of deze tekst.'
  :n?`${n} nummer${n>1?'s':''} toegevoegd${bad?`, ${bad} kon${bad>1?'den':''} niet gelezen worden`:''}. Het eerste staat klaar in de lijst hierboven.`
  :'De link is gevonden, maar de akkoorden konden niet gelezen worden.';
 go()}

/* --- UI --- */
const card=()=>{const n=SONGS.length-BASE;return`<div class="card" id="irz"><h2>iReal Pro importeren</h2>
<p class="mu">Kies een .html- of .txt-bestand met een irealb://-link, sleep het hierheen of plak de link. Mineurnummers worden getoond in hun relatieve majeurtoonsoort; herhalingen en eindingen worden niet uitgeschreven.</p>
<div class="row"><button class="p" data-a="irf">📂 Kies bestand</button><input type="file" id="irf" multiple style="display:none"></div>
<textarea id="irt" rows="2" placeholder="irealb://…">${S.irt||''}</textarea>
<div class="row"><button class="p" data-a="iri">Importeer link</button>${n?`<button data-a="irx">Wis geïmporteerde nummers (${n})</button>`:''}</div>
${S.irm?`<p class="mu">${S.irm}</p>`:''}</div>`};
/* toonsoort zoals in iReal Pro tonen en akkoordnamen ongewijzigd laten */
const LS0=loadSong;
loadSong=function(i,k){LS0(i,k);const s=SONGS[i];
 if(s[4]&&S.A.k===kpc(s[2])){const t=s[3].split('|').flatMap(b=>b.trim().split(/\s+/));S.A.it.forEach((c,j)=>{if(t[j])c.d=t[j]})}};
const keyLabel=A=>{const s=SONGS[A.i];if(!s[4])return null;
 return A.k===kpc(s[2])?s[4]:/m$/.test(s[4])?nm(A.k,A.k+9)+'m':nm(A.k,A.k)};
const A0=V.ana;
V.ana=()=>{let h=A0();const l=keyLabel(S.A);
 if(l)h=h.replace(/Toonsoort: <b>[^<]*<\/b>/,()=>`Toonsoort: <b>${l}</b>`+(/m$/.test(l)?` <span class="mu">(functies tellen vanaf ${nm(S.A.k,S.A.k)}, de relatieve majeur)</span>`:''));
 return h.replace('<div class="card"><h2>Eigen akkoordenschema',()=>card()+'<div class="card"><h2>Eigen akkoordenschema')};

act.irf=()=>document.getElementById('irf').click();
act.iri=()=>{const t=document.getElementById('irt').value;S.irt='';imp(t)};
act.irx=()=>{SONGS.length=BASE;store([]);S.irm='Geïmporteerde nummers gewist.';S.si=0;loadSong(0);go()};
const readFiles=fs=>Promise.all([...fs].map(f=>f.text())).then(a=>imp(a.join('\n')));
document.addEventListener('change',e=>{if(e.target.id=='irf'){readFiles(e.target.files).then(()=>{e.target.value=''})}});
document.addEventListener('dragover',e=>{if(e.target.closest&&e.target.closest('#irz'))e.preventDefault()});
document.addEventListener('drop',e=>{if(e.target.closest&&e.target.closest('#irz')){e.preventDefault();readFiles(e.dataTransfer.files)}});

/* ===== UITBREIDINGEN: akkoordkeuze, zoeken/sorteren, klanken, ritme ===== */

/* --- verminderd (dim7) als vijfde akkoordsoort --- */
SH.o=[0,3,6,9];SUF.o='dim7';QL.o='°';
const P0=parse;
parse=function(s,k){const c=P0(s,k);if(c&&/^(dim|°|o)/.test(c.suf)){c.q='o';c.f=lab(c.r,'o')}return c};

/* --- klanken: synthesizer, piano, gitaar --- */
let INST='syn';try{INST=localStorage.getItem('tmt_inst')||'syn'}catch(e){}
const KSC={};
function ksBuf(m){if(KSC[m])return KSC[m];
 const sr=AC.sampleRate,f=440*2**((m-69)/12),N=Math.max(2,Math.round(sr/f)),n=Math.floor(sr*2.2),
  b=AC.createBuffer(1,n,sr),o=b.getChannelData(0),r=new Float32Array(N);
 let e=0;for(let i=0;i<N;i++){e=.5*e+.5*(Math.random()*2-1);r[i]=e*1.6}
 const dk=Math.min(.9995,Math.pow(.003,1/(f*1.8)));let p=0;
 for(let i=0;i<n;i++){const q=(p+1)%N;o[i]=r[p];r[p]=dk*.5*(r[p]+r[q]);p=q}
 return KSC[m]=b}
const mf=m=>440*2**((m-69)/12);
const synN=(m,ti,d)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=mf(m);
 g.gain.setValueAtTime(0,ti);g.gain.linearRampToValueAtTime(.16,ti+.02);g.gain.exponentialRampToValueAtTime(.001,ti+d);
 o.connect(g);g.connect(AC.destination);o.start(ti);o.stop(ti+d+.05)};
const piaN=(m,ti,d)=>{const f=mf(m);[[1,1],[2,.5],[3,.25],[4,.12],[5,.06]].forEach(([h,a])=>{if(f*h>9000)return;
 const o=AC.createOscillator(),g=AC.createGain(),dd=d/(1+.5*(h-1));o.type='sine';o.frequency.value=f*h*(1+.0003*h*h);
 g.gain.setValueAtTime(0,ti);g.gain.linearRampToValueAtTime(.09*a,ti+.006);g.gain.exponentialRampToValueAtTime(.0008,ti+dd);
 o.connect(g);g.connect(AC.destination);o.start(ti);o.stop(ti+dd+.05)})};
const gitN=(m,ti,d)=>{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=ksBuf(m);
 g.gain.setValueAtTime(.28,ti);g.gain.setValueAtTime(.28,ti+Math.max(.05,d-.25));g.gain.linearRampToValueAtTime(0,ti+d);
 s.connect(g);g.connect(AC.destination);s.start(ti);s.stop(ti+d+.05)};
play=function(ns,t0=0,d=1.1,ex){AC=AC||new(window.AudioContext||window.webkitAudioContext)();try{AC.resume()}catch(e){}
 d=ex?d:Math.max(d,1.35);const t=AC.currentTime+t0+.02,f=INST=='piano'?piaN:INST=='gitaar'?gitN:synN;
 ns.forEach((m,i)=>f(m,t+(INST=='gitaar'&&ns.length>1?i*.03:0),d))};
let TM=0;
function sched(ev){clearInterval(TM);AC=AC||new(window.AudioContext||window.webkitAudioContext)();try{AC.resume()}catch(e){}
 const t0=AC.currentTime+.15;let i=0;
 const tick=()=>{while(i<ev.length&&t0+ev[i].t<AC.currentTime+1.2){const e=ev[i++];play(e.n,Math.max(0,t0+e.t-AC.currentTime),e.d,1)}
  if(i>=ev.length)clearInterval(TM)};
 tick();TM=setInterval(tick,200)}

/* --- schema afspelen op 100 bpm in 4/4: gepunte kwart - achtste - halve rust --- */
act.pp=()=>{const{k,it}=S.PL,bt=60/100,cnt={},ev=[];let t=0;
 it.forEach(c=>cnt[c.bar]=(cnt[c.bar]||0)+1);
 it.forEach(c=>{const n=midi(k,c.r,c.q),m=cnt[c.bar],b=4/m;
  if(m==1)ev.push({t,n,d:.88},{t:t+1.5*bt,n,d:.4});          /* gepunte kwart, achtste, halve rust */
  else if(m==2)ev.push({t,n,d:.88},{t:t+1.5*bt,n,d:.4});      /* per halve maat: gepunte kwart + achtste */
  else ev.push({t,n,d:b*bt*.9});                              /* drie of vier akkoorden: één aanslag per akkoord */
  t+=b*bt});
 sched(ev)};
act.stp=()=>clearInterval(TM);
act.inst=v=>{INST=v;try{localStorage.setItem('tmt_inst',v)}catch(e){}play(midi(0,0,'maj'))};

/* --- volledige akkoordkeuze: positie + soort --- */
const QS=[['maj','majeur'],['D','dominant'],['-','mineur'],['-b5','half verm.'],['o','verm.']];
const bt=(a,v,l,sub,on)=>`<button data-a="${a}" data-v="${v}" class="${on?'on':''}" style="padding:6px 2px;line-height:1.2"><b>${l}</b>${sub?`<br><span class="mu" style="font-size:11px">${sub}</span>`:''}</button>`;
const picker=()=>{const A=S.A,p=S.pr==null?null:S.pr;
 return`<h2>Functie van <b>${A.it[A.sel].d}</b></h2>
<p class="mu" style="margin:4px 0">Snel kiezen</p><div class="g">${PAL.slice(0,7).map(l=>bt('set',l,l)).join('')}</div>
<p class="mu" style="margin:10px 0 4px">Of kies zelf · stap 1: positie</p><div class="g">${RL.map((l,i)=>bt('pr',i,l,'',p===i)).join('')}</div>
<p class="mu" style="margin:10px 0 4px">Stap 2: soort akkoord${p==null?' (kies eerst een positie)':' op '+RL[p]}</p>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${QS.map(([q,n])=>bt('pq',q,p==null?'–':lab(p,q),n)).join('')}</div>`};
act.pr=v=>{S.pr=S.pr===+v?null:+v;go()};
act.pq=q=>{if(S.pr==null)return;const l=lab(S.pr,q);S.pr=null;act.set(l)};
const set0=act.set;act.set=v=>{S.pr=null;set0(v)};

/* --- nummers zoeken en alfabetisch sorteren --- */
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const sOpts=()=>{const q=(S.sq||'').toLowerCase().trim();
 const a=SONGS.map((x,i)=>[x,i]).filter(([x])=>!q||(x[0]+' '+x[1]).toLowerCase().includes(q));
 if(S.so)a.sort((p,r)=>p[0][0].localeCompare(r[0][0],'nl',{sensitivity:'base'}));
 return a.length?a.map(([x,i])=>`<option value="${i}"${i==S.A.i?' selected':''}>${esc(x[0])} (${esc(x[1])})</option>`).join(''):'<option disabled>Geen nummers gevonden</option>'};
const songCtl=()=>`<div class="row" style="margin-top:0"><input id="sq" type="search" placeholder="🔍 Zoek een nummer…" value="${esc(S.sq||'').replace(/"/g,'&quot;')}" style="flex:1;min-height:44px;padding:8px;border-radius:10px;border:1px solid var(--bd);background:var(--card);color:var(--fg);font:inherit"><button data-a="sso" class="${S.so?'on':''}">A–Z</button></div><select data-c="song" id="sl" style="width:100%"${S.sq?' size="6"':''}>${sOpts()}</select>`;
act.sso=()=>{S.so=!S.so;go()};
document.addEventListener('input',e=>{if(e.target.id!='sq')return;S.sq=e.target.value;
 const sl=document.getElementById('sl');sl.innerHTML=sOpts();if(S.sq)sl.setAttribute('size','6');else sl.removeAttribute('size')});

const A1=V.ana;
V.ana=()=>{let h=A1();
 h=h.replace(/<select data-c="song"[^>]*>[\s\S]*?<\/select>/,()=>songCtl());
 h=h.replace(/<h2>Functie van <b>[\s\S]*?<\/b><\/h2><div class="g">[\s\S]*?<\/div>/,()=>picker());
 h=h.replace('<button class="p" data-a="pp">▶ Speel schema</button>',()=>'<button class="p" data-a="pp">▶ Speel schema</button><button data-a="stp">⏹ Stop</button>');
 return h};

/* ===== OEFENPLANTJE: water geven door te oefenen ===== */
const DAGDOEL=1;            /* aantal beantwoorde vragen per dag om het plantje water te geven */
const HPMAX=7;              /* levenspunten: elke dag zonder oefenen -1, na 7 dagen is het dood */
const PK='tmt_plant';
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const addDay=s=>{const[y,m,d]=s.split('-').map(Number),n=new Date(y,m-1,d+1);return n.getFullYear()+'-'+pad(n.getMonth()+1)+'-'+pad(n.getDate())};
const dayDiff=(a,b)=>{const f=x=>{const[y,m,d]=x.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((f(b)-f(a))/864e5)};
const newPlant=h=>{const t=today();return{born:t,upd:t,last:'',hp:HPMAX,waters:0,cnt:0,cd:t,dead:0,hist:h||[]}};
let PL;try{PL=JSON.parse(localStorage.getItem(PK))}catch(e){}
if(!PL||!PL.born)PL=newPlant();
const savePL=()=>{try{localStorage.setItem(PK,JSON.stringify(PL))}catch(e){}};
function settle(){const t=today();let ch=0;
 while(!PL.dead&&PL.upd<t){if(PL.upd!=PL.last)PL.hp--;PL.upd=addDay(PL.upd);ch=1;
  if(PL.hp<=0){PL.hp=0;PL.dead=1;PL.days=dayDiff(PL.born,PL.upd);PL.hist=(PL.hist||[]).concat(PL.days)}}
 if(ch)savePL()}
function water(){settle();if(PL.dead){S.pw='🥀 Je plantje is gestorven. Plant een nieuw plantje bij Score.';go();return}
 const t=today();if(PL.cd!=t){PL.cd=t;PL.cnt=0}PL.cnt++;S.pw='';
 if(PL.last!=t){if(PL.cnt>=DAGDOEL){PL.last=t;PL.hp=Math.min(HPMAX,PL.hp+2);PL.waters++;S.pw='💧 Je plantje kreeg water!'}
  else S.pw='💧 Nog '+(DAGDOEL-PL.cnt)+' antwoord(en) voor water'}
 savePL();go()}
['ans','ck3','chk','gans','gchk'].forEach(k=>{const f=act[k];act[k]=v=>{const n=ST.n;f(v);if(ST.n>n)water()}});
const tab0=act.tab;act.tab=v=>{S.pw='';tab0(v)};
act.np=()=>{PL=newPlant(PL.hist);savePL();S.pw='';go()};

const stageOf=w=>w<2?0:w<5?1:w<10?2:w<20?3:4;
const pEmoji=()=>PL.dead||PL.hp<=2?'🥀':PL.hp<=4?'🍂':['🌱','🌱','🌿','🪴','🌸'][stageOf(PL.waters)];
const plantBtn=()=>{settle();return`<button data-a="tab" data-v="prog" style="min-height:36px;padding:4px 10px;margin-left:auto" title="Je oefenplantje">${S.pw?S.pw+' ':''}${pEmoji()} ${PL.dead?'dood':PL.hp+'/'+HPMAX}</button>`};
function plantSVG(){const dead=PL.dead,t=dead?0:PL.hp/HPMAX,st=stageOf(PL.waters),n=Math.min(5,1+st),H=34+st*14,dr=(1-t)*50,
 col=`hsl(${30+90*t},${dead?22:55}%,${dead?32:38}%)`,tx=60+dr*.6*(dead?1.2:1),ty=100-H*(dead?.8:1);
 let g=`<path d="M60 100 Q60 ${100-H*.6} ${tx} ${ty}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 for(let i=0;i<n;i++){const f=(i+1)/(n+1),px=60+(tx-60)*f*f,py=100-(100-ty)*f,sd=i%2?1:-1,a=sd*(-30+dr*1.2);
  g+=`<ellipse cx="${sd*12}" cy="0" rx="13" ry="5" fill="${col}" transform="translate(${px} ${py}) rotate(${a})"/>`}
 g+=`<ellipse cx="0" cy="-5" rx="5" ry="10" fill="${col}" transform="translate(${tx} ${ty}) rotate(${dr*.8})"/>`;
 if(st==4&&t>.6&&!dead)g+=`<circle cx="${tx}" cy="${ty-14}" r="7" fill="#ec4899"/><circle cx="${tx}" cy="${ty-14}" r="3" fill="#fbbf24"/>`;
 if(S.pw&&S.pw[0]=='💧'&&S.pw.includes('kreeg'))g+=[[30,14],[45,6],[60,16]].map(([x,y])=>`<path d="M${x+20} ${y} q-4 7 0 10 q4-3 0-10z" fill="#38bdf8"/>`).join('');
 return`<svg viewBox="0 0 120 140" width="150" height="175" role="img" aria-label="Oefenplantje">${g}<polygon points="38,100 82,100 75,132 45,132" fill="#b45309"/><rect x="36" y="96" width="48" height="7" rx="2" fill="#92400e"/></svg>`}
function plantCard(){settle();const t=today(),age=dayDiff(PL.born,t)+1,hist=PL.hist||[],best=Math.max(0,...hist,PL.dead?0:age),done=PL.last==t;
 const bar=Array.from({length:HPMAX},(_,i)=>`<span style="display:inline-block;width:26px;height:10px;margin:0 2px;border-radius:4px;background:${i<PL.hp?`hsl(${30+90*PL.hp/HPMAX},55%,40%)`:'var(--bd)'}"></span>`).join('');
 const msg=PL.dead?`Je plantje is gestorven na ${PL.days} dagen. Begin met een nieuw plantje!`
  :done?'💧 Vandaag heeft je plantje al water gehad. Tot morgen!'
  :PL.hp<=2?'⚠️ Je plantje is bijna dood. Oefen nu om het te redden!'
  :PL.hp<HPMAX?'Je plantje heeft dorst. Oefen om het water te geven.':'Je plantje is gezond. Oefen vandaag om het zo te houden.';
 return`<div class="card" style="text-align:center"><h2>🌱 Jouw oefenplantje</h2>${plantSVG()}<div>${PL.dead?'':bar}</div>
<p><b>${msg}</b></p>
<p class="mu">${PL.dead?'':`Dag ${age} · ${PL.waters} dag${PL.waters==1?'':'en'} water gekregen`}${hist.length?`${PL.dead?'':' · '}${hist.length} eerder plantje${hist.length==1?'':'s'}`:''}${best>1?` · record ${best} dagen`:''}</p>
${PL.dead?'<div class="row" style="justify-content:center"><button class="p" data-a="np">🌱 Nieuw plantje</button></div>':''}
<p class="mu">Elke dag dat je oefent (${DAGDOEL} antwoord${DAGDOEL==1?'':'en'}) krijgt het plantje water en herstelt het. Elke dag zonder oefenen verliest het één levenspunt. Na 7 dagen zonder water is het dood en begin je met een nieuw plantje. De voortgang blijft op dit toestel.</p></div>`}
const PG=V.prog;V.prog=()=>PG().replace('</h1>',()=>'</h1>'+plantCard());

/* --- klankkeuze op elk tabblad --- */
const instRow=()=>`<div class="row" style="margin:0 0 6px;align-items:center"><span class="mu">🔊 Klank</span><select data-c="inst" style="min-height:36px;padding:4px 8px">${[['syn','Synthesizer'],['piano','Piano'],['gitaar','Gitaar']].map(([v,n])=>`<option value="${v}"${INST==v?' selected':''}>${n}</option>`).join('')}</select>${plantBtn()}</div>`;
Object.keys(V).forEach(t=>{const f=V[t];V[t]=()=>f().replace('</h1>',()=>'</h1>'+instRow())});

/* --- eerder geïmporteerde nummers terugzetten --- */
saved().forEach(e=>SONGS.push(e));
go();
})();
