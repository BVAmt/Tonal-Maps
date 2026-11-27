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

/* --- eerder geïmporteerde nummers terugzetten --- */
saved().forEach(e=>SONGS.push(e));
go();
})();
