/* ===== MetaFlow v2: batch aktif bersama, mesin alert, simulasi berjalan bersama, adegan isometrik ===== */
const DEMO_B=[
 {id:'DEMO-1',date:'2026-12-15',prov:'Jawa Timur',source:'Perkantoran',device:'Desktop',qty:40,mass:400,cond:'Utuh',batt:'Tidak ada',damage:0,insp:'Belum diinspeksi',trace:'Lengkap',dest:''},
 {id:'DEMO-2',date:'2026-12-15',prov:'DKI Jakarta',source:'Rumah tangga',device:'LCD',qty:60,mass:300,cond:'Rusak ringan',batt:'Tidak ada',damage:1,insp:'Belum diinspeksi',trace:'Sebagian',dest:''},
 {id:'DEMO-3',date:'2026-12-15',prov:'Jawa Barat',source:'Pengepul',device:'Laptop',qty:25,mass:62.5,cond:'Rusak ringan',batt:'Menggembung/rusak',damage:2,insp:'Belum diinspeksi',trace:'Tidak ada',dest:''}];
const activeBatch=S=>S.ab?(S.batches.find(b=>b.id===S.ab)||null):null;
const STC={PASS:'ok',REPROCESS:'warn',HOLD:'off',REJECT:'crit'};
const batchInspection=(S,b)=>b?S.inspections.find(i=>i.batch===b.id)||null:null;
const batchStatus=(S,b)=>{const i=batchInspection(S,b);return i?i.status:'HOLD'};
/* tahap batch diturunkan dari data yang dicatat pengguna; bukan pelacakan waktu nyata */
function batchStage(S,b){if(!b)return null;const i=batchInspection(S,b);
 if(b.batt==='Menggembung/rusak')return{id:'bat',label:'Penanganan baterai (rute bahaya)'};
 if(i)return{id:'qc',label:'Quality control ('+i.status+')'};
 if(b.insp==='Sudah diinspeksi')return{id:'dis',label:'Pembongkaran / meja bongkar'};
 return{id:'insp',label:'Inspeksi masuk (menunggu)'}}
const batchPcb=(b)=>{const keep=1-RD.loss,c=RD.comp[b.device],a=RD.au[b.device];const nominal=b.qty*RD.mass_kg[b.device];
 return{nominal,pcbKg:nominal*c.pcb*keep,auMid:(a[0]+a[1])/2,auG:nominal*c.pcb*keep*((a[0]+a[1])/2)/1000}};
function BatchBar({note}){const[S,D]=useS();const b=activeBatch(S);const st=b?batchStage(S,b):null;const q=b?batchStatus(S,b):null;
 const set=id=>D({t:'set',v:{ab:id||null}});
 if(!S.batches.length)return div({className:'batchbar empty'},h(Ic,{n:'truck',s:16}),div({className:'bb-t'},'Belum ada batch aktif. Pilih atau catat batch agar semua modul menampilkan batch yang sama.'),
  btn({className:'btn',onClick:()=>{D({t:'setBatches',b:DEMO_B});D({t:'set',v:{ab:'DEMO-1',toast:'3 batch demo dimuat (data ilustratif). DEMO-3 sengaja berbaterai rusak.'}})}},'Muat batch demo'),btn({className:'btn',onClick:()=>D({t:'set',v:{page:'supply'}})},'Catat batch'));
 return div({className:'batchbar'},
  div({className:'bb-sel'},h('label',null,'Batch aktif (berlaku di semua modul)'),h('select',{value:b?b.id:'',onChange:e=>set(e.target.value),'aria-label':'Pilih batch aktif'},h('option',{value:''},'Tanpa batch'),S.batches.map(x=>h('option',{key:x.id,value:x.id},x.id+' · '+x.device+' · '+x.qty+' unit')))),
  b?div({className:'bb-chips'},
   span({className:'chip2'},b_(b.device),' × ',b.qty),span({className:'chip2'},fmt(b.mass,1),' kg'),span({className:'chip2'},b.prov),span({className:'chip2'},b.source),
   span({className:cx('tag','t-'+(b.batt==='Menggembung/rusak'?'crit':'ok'))},'Baterai: '+b.batt),
   span({className:'chip2 st'},'Tahap: ',b_(st.label)),span({className:cx('tag','t-'+STC[q])},q),span({className:'chip2'},'Trace: '+b.trace)):div({className:'bb-t'},'Tidak ada batch dipilih: modul memakai masukan manual.'),
  note?div({className:'sm muted bb-n'},note):null)}
/* ===== rekomendasi routing (dipakai Decision Engine dan Control Tower) ===== */
function pickRoute(S,dev,obj){const M=routeModel(dev,S);const views=Object.fromEntries(SC.map(k=>[k,viewOf(S,k)]));const have=!!views.S0;
 const cand=M.R.filter(r=>r.app&&views[r.k]);
 const sc=r=>{const v=views[r.k];const q={thr:-r.t,wait:-v.flow,ret:r.k==='S4'?(v.hi/v.grade):1}[obj];return q};
 let best=null;
 if(obj==='bal'){const rank=(f,desc)=>{const s=cand.slice().sort((a,c2)=>desc?f(c2)-f(a):f(a)-f(c2));return Object.fromEntries(s.map((x,i)=>[x.k,i]))};
  const r1=rank(x=>x.t,false),r2=rank(x=>views[x.k].flow,false),r3=rank(x=>views[x.k].backlog,false),r4=rank(x=>x.k==='S4'?views.S4.hi/views.S4.grade:1,true);
  best=cand.slice().sort((a,c2)=>(r1[a.k]+r2[a.k]+r3[a.k]+r4[a.k])-(r1[c2.k]+r2[c2.k]+r3[c2.k]+r4[c2.k]))[0]}
 else if(OBJ.find(o=>o[0]===obj)[2])best=cand.slice().sort((a,c2)=>sc(c2)-sc(a))[0];
 return{M,views,have,cand,best,alt:cand.filter(r=>best&&r.k!==best.k)}}
/* ===== mesin alert: setiap butir berasal dari kondisi model atau data yang dicatat ===== */
function buildAlerts(S,live){const out=[];const v=viewOf(S,S.sc);const ab=activeBatch(S);
 const add=(lvl,title,detail,basis,go)=>out.push({lvl,title,detail,basis,go});
 if(v){const rows=stationRows(S,S.sc,v);
  rows.filter(r=>r.active).forEach(r=>{const th=r.util>=.95?'crit':r.util>=.85?'warn':null;
   if(th)add(th,r.name+(th==='crit'?' jenuh':' mendekati batas'),'Utilisasi '+fmt(r.util*100,1)+'% pada '+S.sc+' ('+(S.mode==='research'?'riset':'eksplorasi')+').','Aturan tampilan: ≥ 95% critical, ≥ 85% mendekati batas. Ambang adalah konfigurasi antarmuka, bukan standar industri.','facility')});
  const tab=rows[1],lam=RD.lam*(S.mode==='explore'?S.expo.lamMult:1);
  if(tab&&tab.cap<lam)add('crit','Kapasitas nominal meja di bawah kedatangan','Kapasitas '+fmt(tab.cap,0)+' unit/jam < kedatangan '+fmt(lam,0)+' unit/jam. Antrean tumbuh secara struktural.','Kapasitas = jumlah meja / waktu proses rata-rata; kedatangan = λ model.','sim');
  const b0=viewOf(S,'S0');if(b0&&(S.sc==='S3'||S.sc==='S4')&&v.backlog>b0.backlog)add('warn',S.sc+' menaikkan WIP dibanding S0','WIP akhir '+fmt(v.backlog,0)+' vs '+fmt(b0.backlog,0)+' unit pada S0.','Perbandingan langsung hasil skenario; hasil negatif dipertahankan.','sim');
  const m=v.mass;if(m.n_arr!=null){const e=Math.abs(m.n_arr+m.n_wip0-m.n_done-m.n_wip1);add(e<1e-6?'ok':'crit',e<1e-6?'Identitas WIP terpenuhi':'Identitas WIP tidak tertutup','masuk jendela + WIP awal = selesai + WIP akhir; selisih '+fmt(e,6)+' unit.','Hitungan entitas per replikasi.','recovery')}
  const be=Math.abs(m.in_kg-(Object.values(m.streams).reduce((a,x)=>a+x,0)+m.loss_kg));add(be<1e-3?'ok':'crit',be<1e-3?'Neraca massa tertutup':'Neraca massa tidak tertutup','Selisih '+(be<1e-6?'< 1e-6':fmt(be,4))+' kg (massa selesai = fraksi + susut).','Neraca massa batas sistem A.','recovery')}
 else add('warn','Belum ada hasil eksplorasi','Jalankan simulasi eksplorasi agar alert berbasis hasil dapat dihitung.','Mode Scenario Exploration memerlukan simulasi.','sim');
 if(live){const nt=live.c.tab;if(live.q.tab>nt&&nt>0)add('warn','Antrean meja bongkar melebihi jumlah meja','Antrean '+live.q.tab+' unit, meja '+nt+' (simulasi berjalan, jam '+fmt(live.now/3600,1)+').','Aturan: antrean > kapasitas paralel stasiun.','facility');
  if(live.c.insp>0&&live.q.insp>live.c.insp*3)add('warn','Antrean inspeksi menumpuk','Antrean '+live.q.insp+' unit untuk '+live.c.insp+' operator.','Aturan: antrean > 3 × operator.','facility')}
 if(ab){const pc=batchPcb(ab);
  if(ab.batt==='Menggembung/rusak')add('crit','Batch '+ab.id+': baterai rusak','Wajib masuk rute penanganan baterai terpisah; jangan dibongkar di meja biasa.','Ketentuan rute bahaya pada dokumen induk; data baterai dari catatan batch.','supply');
  if(ab.trace==='Tidak ada')add('warn','Batch '+ab.id+': traceability tidak ada','Asal-usul batch tidak terdokumentasi; paspor hanya memuat data yang dicatat pengguna.','Data lengkap/tidak pada catatan batch.','passport');
  if(Math.abs(ab.mass-pc.nominal)/Math.max(1,pc.nominal)>.1)add('warn','Batch '+ab.id+': massa tercatat berbeda dari nominal model','Tercatat '+fmt(ab.mass,1)+' kg vs nominal '+fmt(pc.nominal,1)+' kg ('+ab.qty+' × '+RD.mass_kg[ab.device]+' kg). Selisih > 10%.','Perbandingan massa catatan dengan massa nominal per jenis perangkat.','supply');
  const i=batchInspection(S,ab);
  if(!i)add('info','Batch '+ab.id+': belum ada hasil inspeksi mutu','Status mutu HOLD sampai kadar terukur dan sumber spesifikasi dimasukkan.','Alur QC: PASS hanya dengan spesifikasi terverifikasi.','qc');
  else if(i.status==='HOLD')add('warn','Batch '+ab.id+': HOLD','Dasar: '+i.basis,'Alur QC.','qc');
  else if(i.status==='REPROCESS'||i.status==='REJECT')add('crit','Batch '+ab.id+': '+i.status,'Dasar: '+i.basis+'. Umpan balik: kembali ke reprocessing/penyisihan.','Alur QC dan loop umpan balik mutu.','qc');
  else add('ok','Batch '+ab.id+': PASS','Dasar: '+i.basis,'Alur QC.','qc')}
 if(S.mode==='explore'&&!S.valid)add('info','Kesesuaian mesin browser belum diuji','Jalankan uji kesesuaian di Simulation & Optimization sebelum memakai hasil eksplorasi untuk perbandingan.','Mesin browser memakai generator acak berbeda dari riset.','sim');
 const eco=v?econCalc(S,v):{ok:false},env=v?envCalc(S,v):{ok:false};
 if(!eco.ok)add('off','Ekonomi: DATA GAP','Harga fraksi dan upah belum diisi; margin, NPV tidak dihitung.','Tidak ada data ekonomi pada dokumen riset.','econ');
 if(!env.ok)add('off','Lingkungan: DATA GAP','Daya stasiun dan faktor emisi belum diisi; energi dan emisi tidak dihitung.','Tidak ada data lingkungan pada dokumen riset.','envi');
 const ord={crit:0,warn:1,info:2,ok:3,off:4};return out.sort((a,b2)=>ord[a.lvl]-ord[b2.lvl])}
/* ===== simulasi berjalan bersama (Simulation, Digital Facility, Control Tower) ===== */
const LiveCtx=createContext(null);const useLive=()=>useContext(LiveCtx);
const simOpts=(S,sc)=>({tables:sc==='S1'?S.expo.tables+7:S.expo.tables,tmult:S.expo.tmult,lamMult:S.expo.lamMult,pmis:S.expo.pmis,auMult:S.expo.auMult,nInsp:S.expo.nInsp,nQs:S.expo.nQs,horizon:S.expo.horizon,warm:S.expo.warm});
const reduceMotion=()=>{try{return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function LiveProvider({children}){const[S]=useS();const ref=useRef(null),keyRef=useRef(''),seen=useRef(0),tok=useRef([]);
 const[run,setRun]=useState(false),[speed,setSpeed]=useState(1200),[,setT]=useState(0),[fin,setFin]=useState(null);
 const need=['tower','sim','facility'].includes(S.page);const key=JSON.stringify([S.sc,S.expo.tables,S.expo.tmult,S.expo.lamMult,S.expo.pmis,S.expo.auMult,S.expo.nInsp,S.expo.nQs,S.expo.horizon,S.expo.warm,S.expo.seed]);
 const mk=()=>{const s=new Sim(S.sc,S.expo.seed,simOpts(S,S.sc));ref.current=s;keyRef.current=key;seen.current=0;tok.current=[];setFin(null);setT(t=>t+1);return s};
 useEffect(()=>{if(!need){setRun(false);return}if(ref.current&&keyRef.current===key)return;mk();setRun(false)},[key,need]);
 const feed=s=>{const arr=s.logFrom(seen.current);seen.current=s.logEnd();const now=performance.now(),out=[];
  for(const l of arr){const m=l.msg;let tp=null;if(m==='arrival')tp='rec>insp';else if(m==='routing -> meja bongkar')tp='insp>tab';else if(m==='routing -> uji mutu PCB')tp='tab>qs';else if(m==='departure')tp=s.S.qs?'qs>out':'tab>out';if(tp)out.push({tp,d:l.d,id:l.id,t0:now})}
  const step=Math.max(1,Math.ceil(out.length/14));for(let i=0;i<out.length;i+=step)tok.current.push(out[i]);tok.current=tok.current.filter(k=>now-k.t0<1000).slice(-70)};
 useEffect(()=>{if(!run)return;let last=performance.now(),raf;const loop=t=>{const dt=Math.min(.1,(t-last)/1000);last=t;const s=ref.current;if(s){s.advance(s.now+speed*dt);feed(s);if(s.now>=s.H){setRun(false);setFin(s.stats())}}setT(x=>x+1);raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);return()=>cancelAnimationFrame(raf)},[run,speed]);
 const ctl={s:ref.current,run,speed,setSpeed,fin,tokens:tok.current,
  start:()=>{let s=ref.current;if(!s||s.now>=s.H)s=mk();setRun(true)},pause:()=>setRun(false),reset:()=>{setRun(false);mk()}};
 return h(LiveCtx.Provider,{value:ctl},children)}
function liveSnap(s,S){if(!s)return null;const nt=s.nt;return{now:s.now,H:s.H,c:{insp:s.st.insp.c,tab:s.st.tab.c,qs:s.S.qs?s.st.qs.c:0},busy:{insp:s.st.insp.b,tab:s.st.tab.b,qs:s.st.qs.b},q:{insp:s.st.insp.q.size,tab:s.st.tab.q.size,qs:s.st.qs.q.size},
 qe:{insp:s.st.insp.q.a.slice(0,14).map(z=>z[3].d),tab:s.st.tab.q.a.slice(0,14).map(z=>z[3].d),qs:s.st.qs.q.a.slice(0,10).map(z=>z[3].d)},n:{insp:s.st.insp.n,tab:s.st.tab.n,qs:s.st.qs.n},done:s.done.length,arr:s.ents.filter(e=>e.t0<=s.now).length}}
/* ===== adegan isometrik fasilitas ===== */
const GZ={rec:[0,0,2,2.6],insp:[2.3,0,2.2,2.6],dis:[4.8,0,5.2,2.6],bat:[0,3.2,2,2.2],rep:[2.4,3.2,2.3,2.2],qc:[5,3.2,2.3,2.2],sort:[7.6,3.2,2.4,2.2],qrt:[0,6,2,2],ctl:[2.4,6,2.3,2],sto:[5,6,2.3,2],dsp:[7.6,6,2.4,2]};
const BELT={'rec>insp':[[1,1.3],[3.4,1.3]],'insp>dis':[[3.4,1.3],[9.8,1.3]],'dis>sort':[[9.8,1.3],[9.8,4.8]],'sort>qc':[[9.8,4.8],[6.15,4.8]],'qc>sto':[[6.15,4.8],[6.15,7.2]],'sto>dsp':[[6.15,7.2],[8.8,7.2]],
 'insp>bat':[[3.0,2.4],[3.0,2.9],[1.0,2.9],[1.0,3.7]],'bat>qrt':[[1.0,3.7],[1.0,6.7]],'qc>rep':[[6.0,5.1],[3.5,5.1]],'rep>dis':[[3.5,5.1],[3.5,2.9],[5.2,2.9],[5.2,2.45]]};
const INFO=[['ctl','insp',[3.4,1.3]],['ctl','dis',[7.4,1.3]],['ctl','sort',[8.8,4.3]],['ctl','qc',[6.15,4.3]]];
const TOKP={'rec>insp':[BELT['rec>insp']],'insp>tab':[BELT['insp>dis']],'tab>qs':[BELT['dis>sort']],'qs>out':[BELT['sort>qc'],BELT['qc>sto']],'tab>out':[BELT['dis>sort'],BELT['sort>qc'],BELT['qc>sto']]};
const tokenPts=tp=>TOKP[tp].flat().filter((p,i,a)=>i===0||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]);
const alongPts=(pts,u)=>{let tot=0;const seg=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(l);tot+=l}let d=u*tot;for(let i=0;i<seg.length;i++){if(d<=seg[i]||i===seg.length-1){const f=seg[i]?Math.min(1,d/seg[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]}d-=seg[i]}return pts[pts.length-1]};
const shHex=(hex,f)=>{const n=parseInt(hex.slice(1),16);const r=n>>16,g=(n>>8)&255,b=n&255;const m=x=>Math.max(0,Math.min(255,Math.round(f>=0?x+(255-x)*f:x*(1+f))));return'#'+[m(r),m(g),m(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const DEVC={Desktop:C.forest,CRT:'#64748B',LCD:C.info,Laptop:C.amber,Phone:C.em,Smartphone:'#7C3AED'};
function IsoScene({view,pick,setPick,rows,live,batchAt,tokens,running,nT,nI,nQ,qsOn,showBelts=true,height}){
 const top=view==='top';const OX=top?30:300,OY=top?24:30;
 const P=(x,y,z=0)=>top?[OX+x*58,OY+y*40]:[OX+(x-y)*34,OY+(x+y)*17-z*26];
 const pts=a=>a.map(p=>p.join(',')).join(' ');
 const Bx=(k,x,y,z,w,d,hh,col,o={})=>{const c=col||'#CBD5E1';const T=[P(x,y,z+hh),P(x+w,y,z+hh),P(x+w,y+d,z+hh),P(x,y+d,z+hh)];
  if(top)return h('polygon',{key:k,points:pts(T),fill:shHex(c,.1),stroke:o.stroke||shHex(c,-.35),strokeWidth:.8,opacity:o.op||1});
  const L=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+hh),P(x,y+d,z+hh)],R=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+hh),P(x+w,y,z+hh)];
  return h('g',{key:k,opacity:o.op||1},h('polygon',{points:pts(L),fill:shHex(c,-.08)}),h('polygon',{points:pts(R),fill:shHex(c,-.28)}),h('polygon',{points:pts(T),fill:shHex(c,.12),stroke:o.stroke||'none',strokeWidth:o.sw||0}))};
 const Op=(k,x,y,col)=>{const[hx,hy]=P(x+.08,y+.08,.62);return h('g',{key:k},Bx(k+'b',x,y,0,.16,.16,.42,col||C.em),top?null:h('circle',{cx:hx,cy:hy,r:3.3,fill:'#F2D4B7',stroke:'#C9A27E',strokeWidth:.5}))};
 const status=id=>{const a=AREAS.find(z=>z.id===id);if(!a||!a.real)return'none';const r=rows.find(x=>x.id===a.real);return r?stState(r):'none'};
 const tint={ok:'#E1F3EA',warn:'#FEF3C7',crit:'#FEE2E2',off:'#EEF2F0',maint:'#E0F2FE',none:'#F4F7F5'};
 const floors=AREAS.map(a=>{const[x,y,w,d]=GZ[a.id];const st=status(a.id);const sel=a.id===pick;
  return h('g',{key:'f'+a.id},Bx('f'+a.id,x,y,0,w,d,.06,tint[st],{stroke:sel?C.forest:'#B7C6BD',sw:sel?2.4:.8}))});
 const drawables=[];const add=(k,el)=>drawables.push({k,el});
 const tabN=nT,cols=Math.ceil(tabN/2),sp=Math.min(.42,4.6/cols),tw=sp*.8;
 const busyT=live?live.busy.tab:Math.round(tabN*(rows.find(r=>r.id==='ST-2')?.util||0)),busyI=live?live.busy.insp:Math.round(nI*(rows.find(r=>r.id==='ST-1')?.util||0));
 /* penerimaan: palet dan pintu dok */
 for(let i=0;i<6;i++)add(.3+i*.01,Bx('pl'+i,.3+(i%3)*.5,1.65+Math.floor(i/3)*.45,0,.42,.38,.22+(i%2)*.12,i%2?'#C9B79A':'#B8A27E'));
 add(.2,Bx('dock',.1,.1,0,1.7,.2,.9,'#334155'));add(.25,Bx('dockd',.5,.1,0,.8,.21,.62,'#94A3B8'));
 /* inspeksi */
 for(let i=0;i<Math.min(nI,6);i++){const x=2.45+i*.34;add(x+.4,Bx('is'+i,x,.35,0,.28,.5,.42,i<busyI?C.em:'#CBD5E1'));add(x+.41,Bx('im'+i,x+.09,.5,.42,.04,.2,.2,'#0F172A'));add(x+.5,Op('io'+i,x+.06,.95,i<busyI?C.em:C.off))}
 /* meja bongkar + operator */
 for(let i=0;i<tabN;i++){const c=i%cols,r=Math.floor(i/cols),x=4.95+c*sp,y=r?1.65:.3;const bz=i<busyT;add(x+y+.3,Bx('tb'+i,x,y,0,tw,.7,.36,bz?C.em:'#CBD5E1',{stroke:top?null:null}));add(x+y+.55,Op('to'+i,x+tw*.3,r?1.4:1.0,bz?C.forest:C.off))}
 /* uji mutu PCB */
 for(let i=0;i<Math.max(nQ,1);i++){const on=qsOn;add(7.8+i*1.0+3.4,Bx('qs'+i,7.8+i*1.0,3.4,0,.8,.6,.45,on?C.forest:'#D5DDD8'));add(7.82+i*1.0+3.5,Bx('qk'+i,8.0+i*1.0,3.55,.45,.3,.3,.18,on?C.sage:'#E7ECE9'));if(on)add(7.8+i*1.0+4.2,Op('qo'+i,8.1+i*1.0,4.1,C.forest))}
 /* baterai: kandang bahaya */
 add(1+3.2,Bx('bc',.2,3.4,0,1.6,1.4,.7,'#FCA5A5',{op:.55,stroke:C.crit,sw:1.2}));for(let i=0;i<3;i++)add(1+3.5+i*.01,Bx('bb'+i,.45+i*.45,3.8,0,.35,.35,.28,C.amber));
 /* karantina */
 add(.2+6.2,Bx('qc1',.2,6.2,0,1.5,1.3,.6,'#FDBA74',{op:.6,stroke:C.amber,sw:1.2}));add(.5+6.6,Bx('qb',.6,6.6,0,.5,.5,.35,'#B45309'));
 /* reprocessing */
 add(2.6+3.5,Bx('rm',2.6,3.5,0,1.5,1.0,.7,C.forest));add(2.7+3.5,Bx('rh',3.0,3.7,.7,.6,.6,.3,C.sage));add(3.3+3.6,Bx('rs',3.8,3.6,0,.5,.5,1.0,'#475569'));
 /* quality control */
 add(5.3+3.4,Bx('qb2',5.3,3.4,0,1.5,.6,.45,'#F1F5F9',{stroke:top?null:null}));add(5.4+3.5,Bx('qs2',5.5,3.45,.45,.4,.4,.12,C.em));add(6.2+3.6,Op('qco',6.3,4.0,C.forest));add(5.9+3.4,Bx('qm',6.2,3.45,.45,.04,.3,.3,'#0F172A'));
 /* penyimpanan: rak */
 for(let r=0;r<2;r++)for(let l=0;l<3;l++)add(5.2+r*.9+6.3+l*.05,Bx('rk'+r+l,5.2+r*1.0,6.2,l*.38,.9,.5,.34,[C.sage,'#BFD7CB',C.em][l]));
 /* pengiriman: gerbang dan truk */
 add(7.8+6.1,Bx('dg1',7.8,6.1,0,.12,.12,1.0,'#334155'));add(9.6+6.1,Bx('dg2',9.6,6.1,0,.12,.12,1.0,'#334155'));add(7.8+6.1+.1,Bx('dgl',7.8,6.1,1.0,1.92,.12,.12,'#334155'));
 add(8.0+7.3,Bx('tk',8.0,7.3,0,1.2,.55,.55,'#E2E8F0'));add(9.2+7.3,Bx('tkc',9.2,7.3,0,.4,.55,.38,C.forest));
 /* ruang kontrol */
 add(2.7+6.3,Bx('cb',2.7,6.3,0,1.8,1.2,.85,'#E2E8F0'));add(2.8+7.5,Bx('cw',2.85,7.5,.3,1.5,.04,.3,'#7DD3FC'));add(3.2+6.4,Bx('cm',3.2,6.4,.85,.6,.3,.25,'#0F172A'));
 /* buffer/antrean: tote berwarna dari entitas simulasi */
 const totes=(key,x0,y0,ents,n,total)=>{const out=[];for(let i=0;i<Math.min(ents.length,14);i++)out.push(Bx(key+i,x0+(i%7)*.2,y0+Math.floor(i/7)*.2,0,.16,.16,.14,DEVC[ents[i]]||C.off));return out};
 if(live){add(2.5+2.2,h('g',{key:'bq1'},totes('q1',2.5,2.05,live.qe.insp,live.q.insp)));add(5.0+2.45,h('g',{key:'bq2'},totes('q2',5.0,2.38,live.qe.tab,live.q.tab)));if(qsOn)add(7.7+2.8,h('g',{key:'bq3'},totes('q3',7.7,2.9,live.qe.qs,live.q.qs)))}
 drawables.sort((a,b)=>a.k-b.k);
 /* sabuk konveyor */
 const projB=pts_=>pts_.map(([x,y])=>P(x,y,.12));
 const FCM={m:C.em,h:C.crit,r:C.amber};
 const belts=showBelts?FLOWS.filter(f=>f[2]!=='i'&&BELT[f[0]+'>'+f[1]]).filter(f=>view!=='info').map((f,i)=>{const key=f[0]+'>'+f[1];const pp=projB(BELT[key]);const dstr='M'+pp.map(p=>p.join(',')).join(' L');
  return h('g',{key:'bl'+key},h('path',{d:dstr,fill:'none',stroke:'#64748B',strokeWidth:top?9:8,strokeLinecap:'round',strokeLinejoin:'round',opacity:.5}),h('path',{d:dstr,fill:'none',stroke:'#E2E8F0',strokeWidth:top?6:5.2,strokeLinecap:'round',strokeLinejoin:'round'}),
   h('path',{d:dstr,fill:'none',stroke:FCM[f[2]],strokeWidth:2.2,strokeLinecap:'round',strokeDasharray:'2 9',className:cx('beltflow',running&&'run'),opacity:.95}))}):[];
 const infos=view==='mat'?[]:INFO.map(([a,b,t],i)=>{const[cx0,cy0]=(()=>{const z=GZ[a];return[z[0]+z[2]/2,z[1]+z[3]/2]})();const p1=P(cx0,cy0,1.0),p2=P(t[0],t[1],1.0);return h('line',{key:'in'+i,x1:p1[0],y1:p1[1],x2:p2[0],y2:p2[1],stroke:C.info,strokeWidth:1.6,strokeDasharray:'4 4',opacity:view==='info'?.95:.55})});
 /* token perpindahan entitas dari kejadian simulasi */
 const toks=(tokens||[]).map((k,i)=>{const u=(performance.now()-k.t0)/900;if(u<0||u>1)return null;const pts_=tokenPts(k.tp);const[gx,gy]=alongPts(pts_,u);const[tx,ty]=P(gx,gy,.3);return h('g',{key:'tk'+i+'-'+k.id,style:{pointerEvents:'none'}},h('circle',{cx:tx,cy:ty,r:3.6,fill:DEVC[k.d]||C.off,stroke:'#fff',strokeWidth:1}))});
 const labels=AREAS.map(a=>{const[x,y,w,d]=GZ[a.id];const[lx,ly]=P(x+w/2,y+d,0);const nm=a.n.split(' / ')[0].split(' (')[0];const st=status(a.id);const rr=a.real&&rows.find(r=>r.id===a.real);
  const sub=rr&&rr.active?fmt(rr.util*100,0)+'%':null;
  return h('g',{key:'lb'+a.id,style:{pointerEvents:'none'}},h('text',{x:lx,y:ly+(top?-4:12),textAnchor:'middle',fontSize:8.6,fontWeight:700,fill:C.char,style:{paintOrder:'stroke',stroke:'#fff',strokeWidth:3}},nm.length>24?nm.slice(0,22)+'…':nm),sub?h('text',{x:lx,y:ly+(top?6:22),textAnchor:'middle',fontSize:8.6,fontWeight:700,fill:st==='crit'?C.crit:st==='warn'?'#92400E':C.em,style:{paintOrder:'stroke',stroke:'#fff',strokeWidth:3}},'util '+sub):null)});
 const pin=batchAt&&GZ[batchAt.id]?(()=>{const[x,y,w,d]=GZ[batchAt.id];const[px,py]=P(x+w/2,y+d/2,top?0:1.9);return h('g',{key:'pin',style:{pointerEvents:'none'}},h('path',{d:`M${px},${py+14} l-6,-12 a8,8 0 1 1 12,0 z`,fill:C.crit,stroke:'#fff',strokeWidth:1.4}),h('text',{x:px,y:py+1.5,textAnchor:'middle',fontSize:7.5,fontWeight:700,fill:'#fff'},'B'))})():null;
 const hit=AREAS.map(a=>{const[x,y,w,d]=GZ[a.id];const c=[P(x,y,0),P(x+w,y,0),P(x+w,y+d,0),P(x,y+d,0)];const st=status(a.id);const rr=a.real&&rows.find(r=>r.id===a.real);
  const tip=a.n+(rr?(rr.active?' · utilisasi '+fmt(rr.util*100,1)+'% · '+STX[st]:' · tidak aktif pada skenario ini'):' · area konseptual tanpa data operasional');
  return h('g',{key:'ht'+a.id,role:'button',tabIndex:0,'aria-label':tip,onClick:()=>setPick(a.id),onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setPick(a.id)}},style:{cursor:'pointer',outline:'none'},className:'hitz'},h('title',null,tip),h('polygon',{points:pts(c),fill:'rgba(0,0,0,0)',className:'hitp'}))});
 const slab=Bx('slab',-.3,-.3,-.25,10.6,8.6,.25,'#DDE6E0');
 return h('svg',{viewBox:top?'0 0 640 360':'0 0 640 380',width:'100%',style:height?{maxHeight:height}:null,role:'img','aria-label':'tata letak fasilitas isometrik interaktif'},
  slab,floors,belts,drawables.map(x=>x.el),infos,toks,labels,pin,hit)}
