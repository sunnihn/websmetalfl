/* ===== MetaFlow engine: RNG, DES (event scheduling), rumus massa ===== */
const deepFreeze=o=>{Object.values(o).forEach(v=>{if(v&&typeof v==='object')deepFreeze(v)});return Object.freeze(o)};
const RD=deepFreeze(JSON.parse(JSON.stringify(RD_RAW)));
const SC=['S0','S1','S2','S3','S4'];
const fmt=(x,d=1)=>x==null||Number.isNaN(x)?'n/a':Number(x).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const tri=(r,t)=>{const[a,m,b]=t,u=r(),c=(m-a)/(b-a);return u<c?a+Math.sqrt(u*(b-a)*(m-a)):b-Math.sqrt((1-u)*(b-a)*(b-m))};
class PQ{constructor(){this.a=[]}get size(){return this.a.length}
 push(x){const a=this.a;a.push(x);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p][0]<a[i][0]||(a[p][0]===a[i][0]&&a[p][1]<=a[i][1]))break;[a[p],a[i]]=[a[i],a[p]];i=p}}
 pop(){const a=this.a;if(!a.length)return null;const top=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let s=i,L=2*i+1,R=L+1;const lt=(x,y)=>a[x][0]<a[y][0]||(a[x][0]===a[y][0]&&a[x][1]<a[y][1]);if(L<a.length&&lt(L,s))s=L;if(R<a.length&&lt(R,s))s=R;if(s===i)break;[a[s],a[i]]=[a[i],a[s]];i=s}}return top}
 peek(){return this.a[0]}}
const DEF_OPTS=()=>({tables:null,tmult:1,lamMult:1,pmis:RD.p_mis,auMult:1,nInsp:RD.n_insp,nQs:RD.n_qs,horizon:RD.horizon,warm:RD.warm});
/* Sim: simulation clock + event queue. advance(t) memproses event hingga waktu t (detik). */
class Sim{
 constructor(sc,seed,o){
  const S=RD.scen[sc];this.sc=sc;this.S=S;this.o=Object.assign(DEF_OPTS(),o||{});const op=this.o;
  this.nt=op.tables??S.tables;this.H=op.horizon*3600;this.W=Math.min(op.warm,op.horizon*0.5)*3600;
  const rr=mulberry(seed+1000003);const lam=RD.lam*op.lamMult/3600;
  this.ev=new PQ();this.seq=0;this.ents=[];this.done=[];this.log=[];this.logBase=0;this.nolog=!!op.nolog;this.now=0;
  const types=RD.dev,w=types.map(k=>RD.mix[k]);let t=0;
  while(true){t+=-Math.log(1-rr())/lam;if(t>this.H)break;
   let u=rr(),d=types[types.length-1],c=0;for(let i=0;i<types.length;i++){c+=w[i];if(u<c){d=types[i];break}}
   const au=(RD.au[d][0]+rr()*(RD.au[d][1]-RD.au[d][0]))*op.auMult;
   const e={id:this.ents.length,d,t0:t,au,td:tri(rr,RD.tdis[d])*op.tmult,ti:tri(rr,RD.tinsp),tq:tri(rr,RD.tqs),mis:rr()<op.pmis,sel:false,tend:null,st:'arr'};
   if(S.sel&&RD.sel_types.includes(d)){e.td*=RD.sel_time;e.sel=true}
   this.ents.push(e);this.push(t,'arr',e)}
  this.st={insp:{c:op.nInsp,b:0,q:new PQ(),bt:0,n:0},tab:{c:this.nt,b:0,q:new PQ(),bt:0,n:0},qs:{c:op.nQs,b:0,q:new PQ(),bt:0,n:0}};
 }
 push(t,k,e){this.seq++;this.ev.push([t,this.seq,k,e])}
 L(t,msg,e){if(this.nolog)return;this.log.push({t,msg,id:e.id,d:e.d});if(this.log.length>6000){this.log=this.log.slice(-3000);this.logBase+=3000}}
 logEnd(){return this.logBase+this.log.length}
 logFrom(i){return this.log.slice(Math.max(0,i-this.logBase))}
 prio(e){if(!this.S.prio)return e.t0;const m=RD.mass_kg[e.d],c=RD.comp[e.d];
  const val=m*c.pcb*e.au/1e6*1000*60+m*(c.nonfer*3+c.ferrous*.3+c.battery*.5);return -val/e.td}
 enter(n,e,now){const s=this.st[n];if(s.b<s.c)this.start(n,e,now);else{s.q.push([n==='tab'?this.prio(e):e.t0,e.id,n,e]);e.st='q_'+n;this.L(now,'queue_entry '+n,e)}}
 start(n,e,now){const s=this.st[n];s.b++;e.st='p_'+n;const dur=n==='insp'?e.ti:n==='tab'?e.td:e.tq;
  if(now>=this.W)s.bt+=Math.min(dur,Math.max(0,this.H-now));this.L(now,'processing_start '+n,e);this.push(now+dur,'end_'+n,e)}
 release(n,now){const s=this.st[n];s.b--;if(s.q.size){const x=s.q.pop();this.start(n,x[3],now)}}
 advance(T){T=Math.min(T,this.H);
  while(this.ev.size&&this.ev.peek()[0]<=T){const[now,,k,e]=this.ev.pop();this.now=now;
   if(k==='arr'){this.L(now,'arrival',e);this.enter('insp',e,now)}
   else if(k==='end_insp'){this.L(now,'processing_end insp',e);this.st.insp.n++;this.release('insp',now);this.L(now,'routing -> meja bongkar',e);this.enter('tab',e,now)}
   else if(k==='end_tab'){this.L(now,'processing_end meja',e);this.st.tab.n++;this.release('tab',now);
    if(this.S.qs){this.L(now,'routing -> uji mutu PCB',e);this.enter('qs',e,now)}else{e.tend=now;e.st='done';this.done.push(e);this.L(now,'departure',e)}}
   else if(k==='end_qs'){this.L(now,'quality_inspection selesai ('+(this.qsHigh(e)?'lot mutu tinggi':'lot mutu rendah')+')',e);this.st.qs.n++;this.release('qs',now);e.tend=now;e.st='done';this.done.push(e);this.L(now,'departure',e)}}
  this.now=Math.max(this.now,T)}
 qsHigh(e){let hi=RD.high.includes(e.d);if(e.mis)hi=!hi;return hi}
 stats(){const{H,W,S,nt,done,ents}=this,win=(H-W)/3600;const dn=done.filter(e=>e.tend>=W);let mass=0;const fl=[];
  for(const e of dn){mass+=RD.mass_kg[e.d];fl.push((e.tend-e.t0)/3600)}fl.sort((a,b)=>a-b);
  const streams={ferrous:0,pcb:0,nonfer:0,plastic:0,battery:0,glass:0,other:0};let hiM=0,loM=0,hiA=0,loA=0,cuP=0,cuN=0,auAll=0,mixM=0,mixA=0,loss=0,inm=0;
  for(const e of dn){const m=RD.mass_kg[e.d],c=RD.comp[e.d],keep=1-RD.loss;inm+=m;loss+=m*RD.loss;
   for(const k in streams){if(e.sel&&['ferrous','nonfer','plastic','glass','other'].includes(k))streams.other+=m*c[k]*keep;else streams[k]+=m*c[k]*keep}
   const pm=m*c.pcb*keep,aug=pm*e.au/1e6*1000;auAll+=aug;cuP+=pm*RD.cu_pcb[e.d];cuN+=e.sel?0:m*c.nonfer*keep*RD.cu_nf;mixM+=pm;mixA+=aug;
   if(S.qs){if(this.qsHigh(e)){hiM+=pm;hiA+=aug}else{loM+=pm;loA+=aug}}}
  const pot=e=>{const m=RD.mass_kg[e.d],c=RD.comp[e.d];return[m,m*c.pcb*e.au/1e6*1000,m*c.pcb*RD.cu_pcb[e.d]+(e.sel?0:m*c.nonfer*RD.cu_nf)]};
  const agg=l=>{let k=0,a=0,c=0;for(const e of l){const p=pot(e);k+=p[0];a+=p[1];c+=p[2]}return{n:l.length,kg:k,au:a,cu:c}};
  const A=agg(ents.filter(e=>e.t0>=W)),W0=agg(ents.filter(e=>e.t0<W&&(e.tend==null||e.tend>=W))),W1=agg(ents.filter(e=>e.tend==null));
  const un=ents.filter(e=>e.tend==null);const out={sc:this.sc,thr_kgh:mass/win,thr_uh:dn.length/win,flow_mean:fl.length?fl.reduce((a,b)=>a+b,0)/fl.length:NaN,flow_p95:fl.length?fl[Math.floor(.95*fl.length)]:NaN,
   backlog:un.length,backlog_kg:un.reduce((a,e)=>a+RD.mass_kg[e.d],0),util_tab:this.st.tab.bt/(nt*(H-W)),util_insp:this.st.insp.bt/(this.st.insp.c*(H-W)),util_qs:S.qs?this.st.qs.bt/(this.st.qs.c*(H-W)):0,
   in_kg:inm,loss_kg:loss,streams,pcb_kg:mixM,au_g:auAll,cu_pcb_g:cuP*1000,cu_nf_g:cuN*1000,grade_mix_ppm:mixM?mixA/mixM*1000:NaN,au_hi:hiA,au_lo:loA,pcb_hi:hiM,pcb_lo:loM,
   n_done:dn.length,n_ents:ents.length,n_arr:A.n,kg_arr:A.kg,au_arr:A.au,cu_arr:A.cu,n_wip0:W0.n,kg_wip0:W0.kg,au_wip0:W0.au,cu_wip0:W0.cu,n_wip1:W1.n,kg_wip1:W1.kg,au_wip1:W1.au,cu_wip1:W1.cu,win,bal_err:Math.abs(inm-(Object.values(streams).reduce((a,b)=>a+b,0)+loss))};
  if(S.qs&&hiM>0&&loM>0){out.grade_hi_ppm=hiA/hiM*1000;out.grade_lo_ppm=loA/loM*1000;out.enrich=out.grade_hi_ppm/out.grade_mix_ppm}
  return out}
}
function runReps(sc,n,o,seed0=1){const rs=[];for(let i=0;i<n;i++){const s=new Sim(sc,seed0+i,Object.assign({},o,{nolog:true}));s.advance(s.H);rs.push(s.stats())}return rs}
const tcrit=df=>{const T=[[1,12.706],[2,4.303],[3,3.182],[4,2.776],[5,2.571],[6,2.447],[7,2.365],[8,2.306],[9,2.262],[10,2.228],[14,2.145],[19,2.093],[29,2.045]];let r=1.96;for(const[d,t]of T){if(df<=d){r=t;break}}return r};
function aggregate(rs){const keys=Object.keys(rs[0]).filter(k=>typeof rs[0][k]==='number'),out={n:rs.length};
 for(const k of keys){const v=rs.map(r=>r[k]).filter(x=>!Number.isNaN(x));if(!v.length){out[k]=null;continue}
  const m=v.reduce((a,b)=>a+b,0)/v.length,sd=v.length>1?Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/(v.length-1)):0;
  const tq=v.length>1?tcrit(v.length-1):0;
  const h=tq*sd/Math.sqrt(v.length);out[k]={m,sd,lo:m-h,hi:m+h}}
 out.streams={};for(const k in rs[0].streams)out.streams[k]=rs.reduce((a,r)=>a+r.streams[k],0)/rs.length;return out}
/* ===== Rumus massa & unsur (poin 14) ===== */
const F={
 inputElementMass:(n,massPerDevice,fraction)=>n*massPerDevice*fraction,
 yieldPct:(out,inp)=>inp>0?out/inp*100:null,
 gradePct:(el,tot)=>tot>0?el/tot*100:null,
 retentionPct:(elT,el0)=>el0>0?elT/el0*100:null,
 enrichment:(go,gi)=>gi>0?go/gi:null,
 closure:(inp,outs,loss)=>({err:inp-(outs+loss),pct:inp>0?(outs+loss)/inp*100:null})};
/* ===== Data riset terstruktur untuk UI (dari dataset immutable) ===== */
const RES=(sc)=>{const s=RD.summ[sc],m=RD.mass[sc],f=k=>s[k]?s[k][0]:null;return{
 thr_kgh:f('thr_kgh'),thr_uh:f('thr_uh'),flow:f('flow_mean'),p95:f('flow_p95'),backlog:f('backlog'),backlogKg:f('backlog_kg'),utilTab:f('util_tab'),utilQs:f('util_qs'),utilInsp:m.util_insp,
 grade:f('grade_mix_ppm'),hi:f('grade_hi_ppm'),lo:f('grade_lo_ppm'),enrich:f('enrich'),mass:m,win:RD.horizon-RD.warm,tables:RD.scen[sc].tables}};
const meanTd=(sel)=>RD.dev.reduce((a,d)=>{const t=RD.tdis[d];const mu=(t[0]+t[1]+t[2])/3*(sel&&RD.sel_types.includes(d)?RD.sel_time:1);return a+RD.mix[d]*mu},0);
const KIT={ // nama stasiun dari model riset
 insp:{id:'ST-1',name:'Inspeksi masuk',desc:'Identifikasi perangkat (triangular 20/30/60 s)',mean:(RD.tinsp[0]+RD.tinsp[1]+RD.tinsp[2])/3},
 tab:{id:'ST-2',name:'Meja bongkar',desc:'Pembongkaran manual (waktu per jenis perangkat)'},
 qs:{id:'ST-3',name:'Uji mutu PCB',desc:'Klasifikasi lot PCB (triangular 30/45/75 s), hanya S4',mean:(RD.tqs[0]+RD.tqs[1]+RD.tqs[2])/3}};
