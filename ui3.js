/* ===== Ops, Digital Facility, Simulation, Recovery, QC ===== */
function triPdf(t,w=300,ht=90){const[a,m,b]=t,pk=2/(b-a);const X=x=>10+(x-a)/(b-a)*(w-20),Y=y=>ht-14-y/pk*(ht-26);
 return h('svg',{viewBox:`0 0 ${w} ${ht}`,width:'100%'},h('polygon',{points:`${X(a)},${Y(0)} ${X(m)},${Y(pk)} ${X(b)},${Y(0)}`,fill:C.mint,stroke:C.em,strokeWidth:1.6}),h('line',{x1:10,x2:w-10,y1:ht-14,y2:ht-14,stroke:C.off}),[a,m,b].map((x,i)=>h('text',{key:i,x:X(x),y:ht-3,fontSize:9,textAnchor:'middle',fill:C.char},x+' s')))}
function Ops(){const[S,D]=useS();const v=viewOf(S,S.sc);const[dv,setDv]=useState('Desktop');
 if(!v)return div(h(ModeBanner),h(NeedRun));const rows=stationRows(S,S.sc,v);const win=v.win;const selId=S.sel.station;const sel=rows.find(r=>r.id===selId);
 const vs=SC.map(k=>({k,v:viewOf(S,k)}));const ok=vs.filter(x=>x.v);
 const sNow=S.mode==='explore'&&S.expoRes[S.sc]&&S.expoRes[S.sc].reps?S.expoRes[S.sc].reps.filter(r=>r.ut>=.95).length+' dari '+S.expoRes[S.sc].reps.length+' replikasi dengan utilisasi meja ≥ 95%':'Rerata utilisasi meja '+fmt(v.utilTab*100,1)+'% (per replikasi tidak tersimpan di dataset riset)';
 return div({className:'page'},h(ModeBanner),h(PH,{title:'Facility Operations',sub:'Pemantauan stasiun dari model simulasi. Bukan data sensor; tidak ada label Live.'},h(Badge,{t:SRC_LBL[v.src]})),
  div({className:'g3'},rows.map(r=>h(Card,{key:r.id,title:r.id+' · '+r.name,sub:r.desc,right:span({className:cx('tag','t-'+stState(r))},h(StatusDot,{s:stState(r)}),STX[stState(r)].split(' (')[0]),cls:'clk'},
   r.active?div(h(SegBar,{value:r.util,max:1,color:r.util>=.95?C.crit:r.util>=.85?C.warn:C.em}),
    div({className:'stn-g'},[['Utilisasi',fmt(r.util*100,1)+'%'],['Output (jendela)',fmt(r.thr*win,0)+' unit'],['Kapasitas nominal',fmt(r.cap,0)+' unit/jam'],['Kapasitas efektif',fmt(r.thr,1)+' unit/jam'],['Alokasi',r.c+(r.id==='ST-2'?' meja':' operator')],['Waktu proses rata-rata',fmt(r.mean,0)+' s'],['Antrean masuk',r.queue!=null?fmt(r.queue,0)+' unit (WIP sistem)':'n/a'],['Downtime','Tidak dimodelkan'],['Bottleneck',r.util>=.95?'Ya':'Tidak']].map((x,i)=>div({key:i},div({className:'k'},x[0]),div({className:'v'},x[1])))),btn({className:'btn',onClick:()=>D({t:'set',v:{sel:Object.assign({},S.sel,{station:r.id})}})},'Detail')):Empty({title:'Tidak aktif',children:'Hanya aktif pada S4.'})))),
  h(Note,{title:'OEE tidak dihitung:'},'komponen Availability (downtime), Performance, dan Quality per stasiun tidak tersedia di dokumen riset.'),
  div({className:'g-2'},
   h(Card,{title:'Perbandingan utilisasi stasiun',sub:'Meja bongkar vs inspeksi vs uji mutu, per skenario'},h(Bars,{groups:ok.map(x=>x.k),series:[{name:'Meja bongkar',vals:ok.map(x=>x.v.utilTab*100)},{name:'Inspeksi',vals:ok.map(x=>x.v.utilInsp*100)},{name:'Uji mutu',vals:ok.map(x=>x.v.utilQs?x.v.utilQs*100:null)}],unit:'% utilisasi',hlIdx:ok.findIndex(x=>x.k===S.sc),fmtv:v=>fmt(v,0)})),
   h(Card,{title:'Antrean (WIP) per skenario',sub:'Antrean per stasiun tidak dicatat; WIP adalah seluruh sistem'},h(Bars,{groups:ok.map(x=>x.k),series:[{name:'WIP',vals:ok.map(x=>x.v.backlog),lo:S.mode==='research'?ok.map(x=>RD.summ[x.k].backlog[2]):null,hi:S.mode==='research'?ok.map(x=>RD.summ[x.k].backlog[3]):null}],unit:'unit (CI95 riset)',hlIdx:ok.findIndex(x=>x.k===S.sc),fmtv:v=>fmt(v,0)})),
   h(Card,{title:'Throughput per skenario'},h(Bars,{groups:ok.map(x=>x.k),series:[{name:'Throughput',vals:ok.map(x=>x.v.thr_kgh)}],unit:'kg/jam',hlIdx:ok.findIndex(x=>x.k===S.sc),fmtv:v=>fmt(v,0)})),
   h(Card,{title:'Distribusi waktu proses (triangular, ASUMSI MODEL)',right:h(Seg,{opts:RD.dev.map(d=>[d,d]),v:dv,on:setDv})},div({className:'g-2'},div(div({className:'k'},'Pembongkaran penuh: '+dv),triPdf(RD.tdis[dv])),div(div({className:'k'},'Inspeksi masuk'),triPdf(RD.tinsp)))),
   h(Card,{title:'Frekuensi bottleneck'},div({className:'big-n'},sNow),div({className:'hint'},'Bottleneck: utilisasi stasiun ≥ 95%. Meja bongkar saja yang melampaui batas pada S0, S3, S4.')),
   h(Card,{title:'Beban kerja operator',sub:'Per kelompok; beban per individu tidak dicatat'},ok.length?h(Table,{head:['Skenario','Meja bongkar','Inspeksi (3)','Uji mutu (2)'],rows:ok.map(x=>[x.k,fmt(x.v.utilTab*100,1)+'%',fmt(x.v.utilInsp*100,1)+'%',x.v.utilQs?fmt(x.v.utilQs*100,1)+'%':'-'])}):null)),
  sel?div({className:'drawer'},div({className:'drawer-h'},b_(sel.id+' '+sel.name),btn({className:'ib',onClick:()=>D({t:'set',v:{sel:Object.assign({},S.sel,{station:null})}})},h(Ic,{n:'x',s:16}))),div({className:'drawer-b'},
    [['Proses',sel.desc],['Skenario',S.sc],['Kapasitas',sel.c],['Waktu proses rata-rata',fmt(sel.mean,0)+' s'],['Utilisasi',sel.active?fmt(sel.util*100,2)+'%':'tidak aktif'],['Status',STX[stState(sel)]],['Sumber','Dataset riset (sintetik), 30 replikasi'],['Data lapangan','Tidak ada (DATA GAP)']].map(([k,x])=>div({key:k,className:'kv'},span(k),b_(String(x)))))):null)}
/* ----- Digital Facility ----- */
const AREAS=[
 {id:'rec',n:'Penerimaan',x:0,y:0,real:null},{id:'insp',n:'Inspeksi',x:1,y:0,real:'ST-1'},{id:'dis',n:'Pembongkaran selektif / meja bongkar',x:2,y:0,real:'ST-2'},{id:'sort',n:'Pemilahan material (uji mutu PCB)',x:3,y:0,real:'ST-3'},
 {id:'qrt',n:'Karantina',x:0,y:1,real:null},{id:'bat',n:'Penanganan baterai',x:1,y:1,real:null},{id:'rep',n:'Reprocessing',x:2,y:1,real:null},{id:'qc',n:'Quality control',x:3,y:1,real:null},
 {id:'ctl',n:'Ruang kontrol',x:0,y:2,real:null},{id:'dsp',n:'Pengiriman',x:2,y:2,real:null},{id:'sto',n:'Penyimpanan material jadi',x:3,y:2,real:null}];
const FLOWS=[['rec','insp','m'],['insp','dis','m'],['dis','sort','m'],['sort','qc','m'],['qc','sto','m'],['sto','dsp','m'],['insp','bat','h'],['bat','qrt','h'],['qc','rep','r'],['rep','dis','r'],['ctl','insp','i'],['ctl','dis','i'],['ctl','sort','i'],['ctl','qc','i']];
const FC={m:C.em,i:C.info,r:C.amber,h:C.crit};
/* ----- Simulation ----- */
const EV_COL={arrival:C.info,queue_entry:C.warn,processing_start:C.em,processing_end:C.forest,routing:C.amber,quality_inspection:'#7C3AED',departure:C.char};
function Simulation(){const[S,D]=useS();const ex=S.expo;const sc=S.sc;const L=useLive();const[busy,setBusy]=useState(false);const fin=L.fin,run=L.run,speed=L.speed;
 const s=L.s;const nt=sc==='S1'?ex.tables+7:ex.tables;
 const doReps=(all)=>{setBusy(true);runExplore(S,D,all?SC:[sc],()=>setBusy(false))};
 const stn=[['insp','Inspeksi',ex.nInsp],['tab','Meja bongkar',nt],['qs','Uji mutu PCB',RD.scen[sc].qs?ex.nQs:0]];
 const devCol=d=>({Desktop:C.forest,CRT:C.off,LCD:C.info,Laptop:C.amber,Phone:C.em,Smartphone:'#7C3AED'}[d]);
 const FL={'rec>insp':[2,100],'insp>tab':[100,284],'tab>qs':[284,468],'qs>out':[468,556],'tab>out':[284,556]};
 const fly=L.tokens.map((k,i)=>{const u=(performance.now()-k.t0)/900;if(u<0||u>1||!FL[k.tp])return null;const[a0,a1]=FL[k.tp];return h('circle',{key:'f'+i+'-'+k.id,cx:a0+(a1-a0)*u,cy:244-((k.id*7)%5)*3,r:3.6,fill:devCol(k.d),stroke:'#fff',strokeWidth:1,opacity:.95,pointerEvents:'none'})});
 const logs=s?s.log.filter(l=>l.t<=s.now).slice(-34).reverse():[];
 const res=RD.summ;const mets=[['flow_mean','Waktu alir rata-rata (jam)',2],['backlog','WIP akhir (unit)',0],['util_tab','Utilisasi meja (%)',0],['thr_kgh','Throughput (kg/jam)',0]];
 const expo=S.expoRes;
 return div({className:'page'},h(PH,{title:'Simulation & Optimization',sub:'Discrete event simulation dengan simulation clock dan event queue (event scheduling).'},h(Badge,{t:'Research Simulation'})),
  h(Card,{title:'Research Results (tidak dapat diubah)',sub:'Hasil penelitian: 30 replikasi, seed 1 sampai 30, jendela 144 jam setelah warm-up 16 jam. Simulasi sintetik; bukan validasi lapangan.',right:h(Badge,{t:'Research Simulation'})},
   h(Table,{head:['Skenario','Definisi','Waktu alir (jam) [CI95]','WIP akhir [CI95]','Util. meja','Throughput kg/jam','Au campuran / lot tinggi (ppm)'],rows:SC.map(k=>{const r=res[k];return[b_(k),RD.scen[k].desc.split(': ').pop(),fmt(r.flow_mean[0],3)+' ['+fmt(r.flow_mean[2],3)+'; '+fmt(r.flow_mean[3],3)+']',fmt(r.backlog[0],1)+' ['+fmt(r.backlog[2],1)+'; '+fmt(r.backlog[3],1)+']',fmt(r.util_tab[0]*100,1)+'%',fmt(r.thr_kgh[0],0),fmt(r.grade_mix_ppm[0],0)+(r.grade_hi_ppm?' / '+fmt(r.grade_hi_ppm[0],0):'')]})}),
   div({className:'g-2'},h(Bars,{groups:SC,series:[{name:'Riset',vals:SC.map(k=>res[k].flow_mean[0]),lo:SC.map(k=>res[k].flow_mean[2]),hi:SC.map(k=>res[k].flow_mean[3])},...(Object.keys(expo).length?[{name:'Eksplorasi',vals:SC.map(k=>expo[k]?.flow_mean?.m??null)}]:[])],unit:'jam (waktu alir rata-rata, CI95)',fmtv:v=>fmt(v,2),hlIdx:SC.indexOf(sc)}),
    h(Bars,{groups:SC,series:[{name:'Riset',vals:SC.map(k=>res[k].backlog[0]),lo:SC.map(k=>res[k].backlog[2]),hi:SC.map(k=>res[k].backlog[3])},...(Object.keys(expo).length?[{name:'Eksplorasi',vals:SC.map(k=>expo[k]?.backlog?.m??null)}]:[])],unit:'unit (WIP akhir, CI95)',fmtv:v=>fmt(v,0),hlIdx:SC.indexOf(sc)}))),
  h(Note,{kind:'info',title:'S5 dan S6 tidak tersedia:'},'dokumen riset hanya mendefinisikan S0 sampai S4. Model dan parameter S5/S6 tidak ada, jadi tidak ditambahkan agar tidak mengarang skenario. ',span({className:'sm'},'Status: '),h(Badge,{t:'Not Available'})),
  h(ValidationCard),
  h(Card,{title:'Scenario Exploration (eksperimen pengguna)',sub:'Mesin di browser memakai generator acak berbeda dari riset. Hasilnya tidak identik dengan riset dan tidak boleh disebut hasil penelitian.',right:h(Badge,{t:'User Assumption'})},
   div({className:'g-2'},
    div(div({className:'ctl'},btn({className:'btn pri',onClick:L.start,disabled:run},h(Ic,{n:'play',s:14}),s&&s.now>0&&s.now<s.H?'Resume':'Start'),btn({className:'btn',onClick:L.pause,disabled:!run},h(Ic,{n:'pause',s:14}),'Pause'),btn({className:'btn',onClick:L.reset},h(Ic,{n:'reset',s:14}),'Reset'),
     h('select',{value:speed,onChange:e=>L.setSpeed(Number(e.target.value))},[[60,'60× (1 mnt/dtk)'],[300,'300×'],[1200,'1.200×'],[7200,'7.200×'],[36000,'36.000×']].map(([v,l])=>h('option',{key:v,value:v},l)))),
     div({className:'clock'},'Simulation clock: ',b_(s?fmt(s.now/3600,2):'0'),' jam / ',ex.horizon,' jam · event antre: ',s?s.ev.size:0),
     h('svg',{viewBox:'0 0 560 262',width:'100%',role:'img','aria-label':'animasi entitas bergerak antar stasiun berdasarkan kejadian simulasi'},stn.map(([k,n,c],i)=>{const st=s?s.st[k]:null,x=16+i*184,act=c>0;
      const q=st?st.q.a.slice(0,42).map(z=>z[3]):[];const busy_=st?Math.min(st.b,c):0;
      return h('g',{key:k},h('rect',{x,y:10,width:168,height:230,rx:10,fill:act?'#fff':'#F1F5F9',stroke:act?C.sage:'#E2E8F0'}),h('text',{x:x+84,y:30,textAnchor:'middle',fontSize:11,fontWeight:700,fill:C.char},n+(act?' ('+c+')':' (nonaktif)')),
       act?h('g',null,h('text',{x:x+10,y:52,fontSize:9,fill:'#64748B'},'Sedang diproses: '+busy_+'/'+c),Array.from({length:Math.min(c,24)},(_,j)=>h('rect',{key:j,x:x+10+(j%12)*12.5,y:58+Math.floor(j/12)*14,width:10,height:10,rx:2,fill:j<busy_?C.em:'#DDE5E0'})),
        h('text',{x:x+10,y:100,fontSize:9,fill:'#64748B'},'Antrean: '+(st?st.q.size:0)),q.map((e,j)=>h('circle',{key:j,cx:x+16+(j%14)*11.2,cy:114+Math.floor(j/14)*12,r:4.2,fill:devCol(e.d)})),st&&st.q.size>42?h('text',{x:x+10,y:170,fontSize:9,fill:C.char},'+'+(st.q.size-42)+' lainnya'):null,
        h('text',{x:x+10,y:228,fontSize:9,fill:C.char},'Selesai di stasiun: '+(st?st.n:0))):null)}),h('g',{className:'fly'},fly)),
     div({className:'legend'},RD.dev.map(d=>span({key:d},h('i',{style:{background:devCol(d)}}),d)))),
    div(div({className:'sub-t'},'Parameter (menyalakan ulang simulasi saat diubah)'),
     div({className:'form sm'},
      h(Field,{label:'Skenario'},div({className:'k'},scLabel(sc)+' (ganti di bar atas)')),
      h(Field,{label:'Jumlah meja (S1 menambah 7)'},h(Num,{v:ex.tables,on:v=>D({t:'expo',v:{tables:v||1}}),min:1,max:80,step:1})),
      h(Field,{label:'Laju kedatangan (unit/jam): '+fmt(RD.lam*ex.lamMult,1)},h(Num,{v:ex.lamMult,on:v=>D({t:'expo',v:{lamMult:v||1}}),min:.1,max:3,step:.1})),
      h(Field,{label:'Pengali waktu proses'},h(Num,{v:ex.tmult,on:v=>D({t:'expo',v:{tmult:v||1}}),min:.2,max:3,step:.1})),
      h(Field,{label:'Operator inspeksi'},h(Num,{v:ex.nInsp,on:v=>D({t:'expo',v:{nInsp:v||1}}),min:1,max:20,step:1})),
      h(Field,{label:'Operator uji mutu (S4)'},h(Num,{v:ex.nQs,on:v=>D({t:'expo',v:{nQs:v||1}}),min:1,max:20,step:1})),
      h(Field,{label:'Probabilitas salah klasifikasi'},h(Num,{v:ex.pmis,on:v=>D({t:'expo',v:{pmis:Math.min(.5,v||0)}}),min:0,max:.5,step:.01})),
      h(Field,{label:'Pengali kadar Au (asumsi retensi/kadar)'},h(Num,{v:ex.auMult,on:v=>D({t:'expo',v:{auMult:v||1}}),min:.2,max:3,step:.1})),
      h(Field,{label:'Durasi simulasi (jam)'},h(Num,{v:ex.horizon,on:v=>D({t:'expo',v:{horizon:Math.max(10,Math.min(400,v||160))}}),min:10,max:400,step:10})),
      h(Field,{label:'Random seed'},h(Num,{v:ex.seed,on:v=>D({t:'expo',v:{seed:Math.max(1,Math.round(v||1))}}),min:1,step:1})),
      h(Field,{label:'Jumlah replikasi'},h(Num,{v:ex.reps,on:v=>D({t:'expo',v:{reps:Math.max(1,Math.min(30,Math.round(v||1)))}}),min:1,max:30,step:1}))),
     div({className:'dis-p'},[['Kapasitas buffer','Tidak terbatas pada model riset'],['Probabilitas routing','Deterministik menurut skenario; hanya salah klasifikasi yang acak'],['Downtime','Tidak dimodelkan'],['Distribusi waktu proses','Triangular (tetap dari dokumen)']].map(([k,x])=>div({key:k,className:'kv'},span(k),b_(x),h(Badge,{t:'Not Available'})))),
     div({className:'row'},btn({className:'btn pri',disabled:busy,onClick:()=>doReps(false)},busy?'Menghitung…':'Jalankan '+ex.reps+' replikasi ('+sc+')'),btn({className:'btn',disabled:busy,onClick:()=>doReps(true)},'Jalankan S0 sampai S4')))),
   div({className:'g-2'},h(Card,{title:'Event log',sub:'arrival, queue entry, processing start/end, routing, quality inspection, departure'},div({className:'log'},logs.length?logs.map((l,i)=>div({key:i,className:'ev'},span({className:'et'},fmt(l.t/3600,3)+' j'),h('i',{style:{background:EV_COL[l.msg.split(' ')[0]]||C.off}}),span('#'+l.id+' '+l.d+' · '+l.msg))):div({className:'muted sm'},'Tekan Start untuk memulai. Log menampilkan 34 kejadian terakhir.'))),
    h(Card,{title:'Output simulasi berjalan',sub:fin?'Replikasi tunggal selesai (seed '+ex.seed+')':'Dihitung dari kejadian sampai saat ini'},
     s?(()=>{const done=s.done.length,arr=s.ents.filter(e=>e.t0<=s.now).length,el=Math.max(1,s.now);const f=fin||null;return div({className:'rec'},[['Kedatangan',arr+' unit'],['Selesai',done+' unit'],['WIP',(arr-done)+' unit'],['Throughput berjalan',fmt(done/(el/3600),1)+' unit/jam'],['Utilisasi meja sejauh ini',fmt(s.st.tab.bt/Math.max(1,nt*Math.max(1,s.now-s.W))*100,1)+'% (setelah warm-up)'],['Waktu alir rata-rata',f?fmt(f.flow_mean,3)+' jam':'dihitung saat selesai'],['Massa ke fraksi target',f&&f.enrich?'Au lot tinggi '+fmt(f.grade_hi_ppm,0)+' ppm':(f?'tidak ada lot target':'dihitung saat selesai')],['Energi','Not Available (daya belum diisi)']].map((x,i)=>div({key:i,className:'recrow'},div({className:'k'},x[0]),div({className:'v'},x[1]))))})():null))),
   Object.keys(expo).length?h(Card,{title:'Hasil eksplorasi (rerata '+ex.reps+' replikasi, CI95)',right:h(Badge,{t:'User Assumption'})},h(Table,{head:['Skenario','Waktu alir (jam) [CI95]','WIP akhir [CI95]','Util. meja','Throughput kg/jam'],rows:SC.filter(k=>expo[k]).map(k=>{const a=expo[k];return[k,fmt(a.flow_mean.m,3)+' ['+fmt(a.flow_mean.lo,3)+'; '+fmt(a.flow_mean.hi,3)+']',fmt(a.backlog.m,1)+' ['+fmt(a.backlog.lo,1)+'; '+fmt(a.backlog.hi,1)+']',fmt(a.util_tab.m*100,1)+'%',fmt(a.thr_kgh.m,0)]})})):null)}
/* ----- Quality Control ----- */
function QC(){const[S,D]=useS();const ab0=activeBatch(S);const[f,setF]=useState({batch:ab0?ab0.id:'',measured:'',method:'',specSrc:'',specMin:'',rejectMin:'',reason:''});
 const status=(i)=>{const m=num(i.measured),sm=num(i.specMin),rm=num(i.rejectMin);const verified=i.specSrc&&i.specSrc.trim()!==''&&sm!=null;
  if(m==null||!verified)return{s:'HOLD',basis:m==null?'Kadar terukur belum ada':'Sumber spesifikasi terverifikasi belum ada'};
  if(m>=sm)return{s:'PASS',basis:'Terukur '+m+' ≥ spesifikasi '+sm+' ppm ('+i.specSrc+')'};
  if(rm!=null&&m<rm)return{s:'REJECT',basis:'Terukur '+m+' < batas tolak '+rm+' ppm'};return{s:'REPROCESS',basis:'Terukur '+m+' < spesifikasi '+sm+' ppm; di atas batas tolak'}};
 const stc={PASS:'ok',REPROCESS:'warn',HOLD:'off',REJECT:'crit'};
 const rows=[...S.batches.map(b=>{const a=RD.au[b.device],pred=(a[0]+a[1])/2,i=S.inspections.find(x=>x.batch===b.id);const st=i?status(i):{s:'HOLD',basis:'Belum diinspeksi'};
  return{id:b.id,cat:'PCB ('+b.device+')',meas:i?num(i.measured):null,pred,cont:null,ret:98,method:i?.method||'-',spec:i?.specSrc||'-',st:st.s,basis:st.basis}}),
  ...(S.mode==='research'?[['LOT-S4-TINGGI',RD.summ.S4.grade_hi_ppm[0]],['LOT-S4-RENDAH',RD.summ.S4.grade_lo_ppm[0]]].map(([id,g])=>({id,cat:'Lot PCB (riset S4)',meas:null,pred:g,cont:null,ret:98,method:'Simulasi sintetik',spec:'-',st:'HOLD',basis:'Spesifikasi pembeli tidak ada di dokumen riset'})):[])];
 const submit=()=>{if(!f.batch){D({t:'set',v:{toast:'Pilih batch.'}});return}const st=status(f);D({t:'inspect',i:Object.assign({},f,{status:st.s,basis:st.basis,at:new Date().toLocaleString('id-ID')})});D({t:'set',v:{ab:f.batch}});D({t:'set',v:{toast:'Hasil inspeksi '+f.batch+' dikirim ke Decision Engine: '+st.s}})};
 return div({className:'page'},h(ModeBanner),h(PH,{title:'Quality Control',sub:'Status mutu hanya PASS bila spesifikasi terverifikasi dipenuhi. Tidak ada spesifikasi pembeli yang dikarang.'},h(Badge,{t:'User Assumption'})),h(BatchBar),
  div({className:'g4 sm-g'},[['PASS','Seluruh persyaratan terverifikasi terpenuhi'],['REPROCESS','Perlu pengolahan ulang'],['HOLD','Data atau spesifikasi belum lengkap'],['REJECT','Tidak memenuhi persyaratan terverifikasi']].map(([k,t])=>div({key:k,className:'mini'},div({className:'mini-t'},span({className:cx('tag','t-'+stc[k])},k)),div({className:'mini-v'},rows.filter(r=>r.st===k).length),div({className:'mini-s'},t)))),
  h(Card,{title:'Inspeksi mutu per batch dan fraksi'},h(Table,{head:['Batch/Lot','Kategori','Kadar terukur (ppm Au)','Kadar prediksi (ppm)','Kontaminasi','Retensi','Metode','Sumber spesifikasi','Status','Dasar keputusan'],empty:'Belum ada batch. Catat batch di Supply & Batch Tracking.',rows:rows.map(r=>[b_(r.id),r.cat,r.meas==null?'belum ada':fmt(r.meas,1),fmt(r.pred,0),h(Badge,{t:'Not Available'}),r.ret+'% (massa, asumsi)',r.method,r.spec,span({className:cx('tag','t-'+stc[r.st])},r.st),r.basis])})),
  div({className:'g-2'},h(Card,{title:'Panel umpan balik ke Decision Engine'},S.batches.length?div({className:'form sm'},
    h(Field,{label:'Batch'},h('select',{value:f.batch||(ab0?ab0.id:''),onChange:e=>setF(Object.assign({},f,{batch:e.target.value}))},h('option',{value:''},'Pilih'),S.batches.map(b=>h('option',{key:b.id},b.id)))),
    h(Field,{label:'Kadar terukur Au (ppm)'},h(Num,{v:f.measured,on:v=>setF(Object.assign({},f,{measured:v}))})),
    h(Field,{label:'Metode inspeksi'},h('input',{value:f.method,onChange:e=>setF(Object.assign({},f,{method:e.target.value})),placeholder:'mis. hasil uji laboratorium'})),
    h(Field,{label:'Sumber spesifikasi (wajib untuk PASS/REJECT)'},h('input',{value:f.specSrc,onChange:e=>setF(Object.assign({},f,{specSrc:e.target.value})),placeholder:'dokumen/pembeli yang Anda verifikasi'})),
    h(Field,{label:'Spesifikasi minimum (ppm)'},h(Num,{v:f.specMin,on:v=>setF(Object.assign({},f,{specMin:v}))})),
    h(Field,{label:'Batas tolak (ppm)'},h(Num,{v:f.rejectMin,on:v=>setF(Object.assign({},f,{rejectMin:v}))})),
    h(Field,{label:'Alasan reprocessing'},h('input',{value:f.reason,onChange:e=>setF(Object.assign({},f,{reason:e.target.value}))})),
    div({className:'form-a'},btn({className:'btn pri',onClick:submit},'Kirim ke Decision Engine'))):Empty({title:'Belum ada batch',children:'Tambah batch dulu.'})),
   h(Card,{title:'Riwayat perubahan keputusan'},S.inspections.length?h(Table,{head:['Batch','Status','Dasar','Alasan'],rows:S.inspections.map(i=>[i.batch,span({className:cx('tag','t-'+stc[i.status])},i.status),i.basis,i.reason||'-'])}):Empty({title:'Belum ada riwayat',children:'Hasil inspeksi yang dikirim akan tercatat di sini dan terbaca Decision Engine.'}))))}
