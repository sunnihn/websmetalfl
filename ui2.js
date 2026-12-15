/* ===== Shell + Overview + Supply + Ident + Quality + Decision ===== */
const STREAMS=[['ferrous','Logam besi'],['pcb','PCB'],['nonfer','Logam nonbesi (Cu, Al, kabel)'],['plastic','Plastik'],['battery','Baterai'],['glass','Kaca dan layar'],['other','Lainnya dan residu']];
const MU=(S,kg)=>S.units.mass==='t'?[kg/1000,'t']:[kg,'kg'];
const SRC_LBL={research:'Research Simulation',explore:'User Assumption'};
const num=x=>x===''||x==null||Number.isNaN(Number(x))?null:Number(x);
/* ekonomi: hanya dihitung bila semua masukan tersedia; nilai hilang tidak dianggap nol */
function econCalc(S,v,sc){sc=sc||S.sc;if(!v)return{ok:false,missing:['hasil simulasi']};
 const pr=S.prices,co=S.costs,miss=[];const m=v.mass.streams;
 const need=[['pcb','Harga PCB (lot campuran)'],['ferrous','Harga logam besi'],['nonfer','Harga logam nonbesi'],['plastic','Harga plastik'],['battery','Harga baterai'],['glass','Harga kaca/layar'],['other','Harga lainnya/residu']];
 let rev=0;const lines=[];
 const hiLo=sc==='S4'&&(pr.pcb_hi!==''&&pr.pcb_hi!=null)&&(pr.pcb_lo!==''&&pr.pcb_lo!=null);
 for(const[k,l]of need){if(k==='pcb'&&hiLo){const a=v.mass.pcb_hi*num(pr.pcb_hi)+v.mass.pcb_lo*num(pr.pcb_lo);rev+=a;lines.push(['PCB lot tinggi + rendah',a]);continue}
  const pv=num(pr[k]);if(pv==null){miss.push(l)}else{const a=m[k]*pv;rev+=a;lines.push([l,a])}}
 const wage=num(co.wage);if(wage==null)miss.push('Upah per operator per jam');
 const other=num(co.other);const win=v.win;const nOps=v.tables+RD.n_insp+(sc==='S4'?RD.n_qs:0);
 const labor=wage==null?null:wage*nOps*win;const proc=other==null?0:other*(v.mass.in_kg);
 const ok=miss.length===0;
 return{ok,missing:miss,rev:ok?rev:null,labor,proc,margin:ok?rev-labor-proc:null,lines,nOps,win,note:other==null?'Biaya variabel lain (listrik, uji, residu) belum diisi: margin parsial belum memuat komponen itu.':null}}
function envCalc(S,v,sc){sc=sc||S.sc;if(!v)return{ok:false,missing:['hasil simulasi']};const e=S.env,miss=[];
 const ef=num(e.ef),kt=num(e.kwTable),ki=num(e.kwInsp),kq=num(e.kwQs);
 if(kt==null)miss.push('Daya rata-rata meja bongkar (kW)');if(ki==null)miss.push('Daya stasiun inspeksi (kW)');if(sc==='S4'&&kq==null)miss.push('Daya stasiun uji mutu (kW)');
 if(ef==null)miss.push('Faktor emisi listrik');if(ef!=null&&(!e.efSrc||!e.efYear))miss.push('Sumber dan tahun faktor emisi');
 if(miss.length)return{ok:false,missing:miss};
 const win=v.win,kwh=v.utilTab*v.tables*kt*win+v.utilInsp*RD.n_insp*ki*win+(sc==='S4'?v.utilQs*RD.n_qs*kq*win:0);
 const devices=v.thr_uh*win,kg=v.mass.in_kg;return{ok:true,kwh,kwhUnit:kwh/devices,kwhKg:kwh/kg,em:kwh*ef,emKg:kwh*ef/kg,win,devices}}
const scLabel=sc=>sc+' · '+({S0:'Baseline',S1:'+7 meja',S2:'Bongkar selektif',S3:'Routing nilai',S4:'Routing + uji mutu PCB'}[sc]);
function stationRows(S,sc,v){if(!v)return[];const q=RD.scen[sc].qs;
 const tabMean=meanTd(RD.scen[sc].sel);const nt=v.tables;
 const mk=(id,name,desc,c,mean,util,thr,active)=>({id,name,desc,c,mean,util,thr,active,cap:active?c/mean*3600:null});
 return[mk('ST-1',KIT.insp.name,KIT.insp.desc,RD.n_insp,KIT.insp.mean,v.utilInsp,v.thr_uh,true),
  Object.assign(mk('ST-2',KIT.tab.name,KIT.tab.desc,nt,tabMean,v.utilTab,v.thr_uh,true),{queue:v.backlog}),
  mk('ST-3',KIT.qs.name,KIT.qs.desc,RD.n_qs,KIT.qs.mean,v.utilQs,v.thr_uh,q)]}
const stState=(r)=>!r.active?'off':r.util>=.95?'crit':r.util>=.85?'warn':'ok';
const STX={ok:'Normal',warn:'Mendekati batas',crit:'Bottleneck (utilisasi ≥ 95%)',maint:'Pemeliharaan',off:'Tidak aktif pada skenario ini'};
/* ----- Sidebar & Top ----- */
function Sidebar(){const[S,D]=useS();const c=S.collapsed;
 return h('aside',{className:cx('side',c&&'col',S.navOpen&&'open'),'aria-label':'Navigasi utama'},
  div({className:'brand'},div({className:'logo'},h(Ic,{n:'recycle',s:18,c:'#fff'})),!c?div(div({className:'bn'},'MetaFlow'),div({className:'bs'},'Material Recovery & Decision Support')):null),
  h('nav',null,NAV.map(([g,items])=>div({key:g,className:'ng'},!c?div({className:'ngt'},g):div({className:'ngs'}),items.map(([id,l,ic])=>btn({key:id,className:cx('ni',S.page===id&&'on'),title:l,onClick:()=>D({t:'set',v:{page:id,navOpen:false}})},h(Ic,{n:ic,s:17}),!c?span(l):null))))),
  btn({className:'ni coll',onClick:()=>D({t:'set',v:{collapsed:!c}}),title:c?'Perluas':'Perkecil'},h(Ic,{n:c?'right':'left',s:17}),!c?span('Perkecil'):null))}
function TopNav(){const[S,D]=useS();const alerts=useMemo(()=>buildAlerts(S,null),[S.mode,S.sc,S.expoRes,S.prices,S.costs,S.batches,S.inspections,S.ab,S.valid,S.env,S.expo]);const act=alerts.filter(a=>a.lvl==='crit'||a.lvl==='warn');
 return h('header',{className:'top'},
  btn({className:'ib navb',title:'Menu navigasi','aria-label':S.navOpen?'Tutup menu navigasi':'Buka menu navigasi','aria-expanded':!!S.navOpen,onClick:()=>D({t:'set',v:{navOpen:!S.navOpen}})},h(Ic,{n:S.navOpen?'x':'menu',s:18})),
  div({className:'crumb'},div({className:'tl'},'MetaFlow'),div({className:'cb'},'Command Center / ',b_(PAGE_NAME[S.page]))),
  div({className:'top-r'},
   div({className:'scsel',role:'group','aria-label':'Pilih skenario'},SC.map(k=>btn({key:k,className:S.sc===k?'on':'','aria-pressed':S.sc===k,title:RD.scen[k].desc,onClick:()=>D({t:'set',v:{sc:k}})},k))),
   h(Seg,{opts:[['research','Research Results','Research'],['explore','Scenario Exploration','Explore']],v:S.mode,on:m=>D({t:'set',v:{mode:m}})}),
   span({className:cx('pill',S.mode==='research'?'p-ok':'p-warn'),title:'Tidak terhubung ke sensor atau fasilitas fisik'},h(StatusDot,{s:S.mode==='research'?'ok':'warn'}),S.mode==='research'?'Research · sintetik':'Exploration'),
   div({className:'rel'},btn({className:'ib',title:'Alert dan catatan sistem','aria-label':'Alert: '+act.length+' aktif',onClick:()=>D({t:'set',v:{notif:!S.notif}})},h(Ic,{n:'bell',s:16}),act.length?span({className:'cnt'},act.length):null),
    S.notif?div({className:'pop'},div({className:'pop-t'},'Alert dari kondisi model dan batch'),alerts.slice(0,7).map((a,i)=>div({key:i,className:cx('al','al-'+LVL[a.lvl][0])},h(StatusDot,{s:LVL[a.lvl][0]}),div(b_(a.title),div({className:'sm muted'},a.detail)))),btn({className:'btn sm',onClick:()=>D({t:'set',v:{page:'tower',notif:false}})},'Buka Control Tower')):null),
   btn({className:'btn exp',onClick:()=>D({t:'set',v:{page:'reports'}})},h(Ic,{n:'down',s:14}),span({className:'bl'},'Export')),
   btn({className:'btn pri',onClick:()=>D({t:'set',v:{present:true}})},h(Ic,{n:'screen',s:14}),span({className:'bl'},'Presentation Mode'))))}
function notifs(S){const a=[];const v=viewOf(S,S.sc);const b=viewOf(S,'S0');
 a.push(['off','Margin, NPV, dan emisi: DATA GAP. Isi di Economic/Environmental (mode eksplorasi).']);
 if(S.mode==='research'){a.push(['warn','S3 dan S4 menaikkan antrean tersisa dibanding S0 (hasil negatif dipertahankan).']);a.push(['ok','Neraca massa tertutup: galat maksimum 5,2e-8 kg.'])}
 else if(!v)a.push(['warn','Belum ada hasil eksplorasi. Jalankan simulasi.']);
 if(v&&v.utilTab>=.95)a.push(['crit','Meja bongkar jenuh (utilisasi '+fmt(v.utilTab*100,1)+'%) pada '+S.sc+'.']);
 a.push(['maint','Data lapangan lokal belum ada; semua parameter waktu adalah ASUMSI MODEL.']);return a}
/* ----- OVERVIEW ----- */
function Overview(){const[S,D]=useS();const v=viewOf(S,S.sc),b=viewOf(S,'S0');
 if(!v)return div(h(ModeBanner),h(NeedRun));
 const dlt=(x,y,good,d=1)=>x==null||y==null||!b||S.sc==='S0'?null:(x-y>=0?'+':'')+fmt((x-y)/y*100,d)+'% vs S0';
 const dgood=(x,y,lowerBetter)=>x==null||y==null||S.sc==='S0'?undefined:(lowerBetter?x<y:x>y);
 const eco=econCalc(S,v),env=envCalc(S,v);const ret=(v.mass.in_kg-v.mass.loss_kg)/v.mass.in_kg;
 const rows=stationRows(S,S.sc,v);const m=v.mass;
 const ranks=SC.map(k=>({k,v:viewOf(S,k)})).filter(x=>x.v);
 const bestBl=ranks.slice().sort((a,c)=>a.v.backlog-c.v.backlog)[0];
 return div({className:'page'},h(ModeBanner),
  h(PH,{title:'Executive Command Center',sub:scLabel(S.sc)+' · jendela ukur '+fmt(v.win,0)+' jam · '+v.n+' replikasi'},h(Seg,{opts:SC.map(k=>[k,k]),v:S.sc,on:k=>D({t:'set',v:{sc:k}})}),h(Seg,{opts:[['kg','kg'],['t','ton']],v:S.units.mass,on:u=>D({t:'nested',k:'units',v:{mass:u}})}),h(Seg,{opts:[['jam','jam'],['menit','menit']],v:S.units.time,on:u=>D({t:'nested',k:'units',v:{time:u}})}),h(Badge,{t:SRC_LBL[v.src]})),
  div({className:'g4'},
   h(KPI,{hero:true,title:'Throughput per shift',tip:'Massa perangkat selesai diproses per shift 8 jam (jendela setelah warm-up). Basis 250 hari × 8 jam per tahun (ASUMSI MODEL).',value:fmt(MU(S,v.thr_kgh*8)[0],S.units.mass==='t'?2:0),unit:MU(S,1)[1]+'/shift',delta:dlt(v.thr_kgh,b.thr_kgh),deltaGood:dgood(v.thr_kgh,b.thr_kgh),note:fmt(v.thr_uh*8,0)+' unit/shift',src:SRC_LBL[v.src],status:'Tidak ada target di dokumen'}),
   h(KPI,{title:'Material retention performance',tip:'Retensi massa setelah susut penanganan 2% (ASUMSI MODEL). Bukan retensi unsur dan bukan ekstraksi logam.',value:fmt(ret*100,1),unit:'%',gauge:{value:ret,max:1,label:'massa'},note:S.sc==='S4'?'Au di lot mutu tinggi: '+fmt(m.au_hi/m.au_g*100,1)+'% dari Au PCB':'Tidak ada lot target pada '+S.sc,src:SRC_LBL[v.src],status:'Denominator: massa masuk'}),
   h(KPI,{title:'Work-in-process',tip:'Perangkat yang belum selesai pada akhir simulasi (antrean + sedang diproses).',value:fmt(v.backlog,0),unit:'unit',delta:dlt(v.backlog,b.backlog),deltaGood:dgood(v.backlog,b.backlog,true),note:fmt(v.backlogKg,0)+' kg',src:SRC_LBL[v.src],status:'Lebih rendah lebih baik'}),
   h(KPI,{title:'Partial operating margin',tip:'Pendapatan material dikurangi biaya tenaga kerja dan biaya variabel yang Anda isi. Tidak dihitung bila harga/biaya belum lengkap.',value:eco.ok?fmt(eco.margin/1e6,2):null,unit:eco.ok?'juta Rp':null,note:eco.ok?(eco.margin<0?'Margin negatif dipertahankan':eco.note):'DATA GAP: isi harga dan upah di Economic Analysis',src:eco.ok?'User Assumption':'Not Available',status:eco.ok?'Jendela '+fmt(v.win,0)+' jam':'Tidak ada data riset'})),
  (()=>{const hasB=m.n_arr!=null,dg=S.units.mass==='t'?2:0,mu=MU(S,1)[1];const idn=hasB?m.n_arr+m.n_wip0-m.n_done-m.n_wip1:null;
   const T=[['Perangkat masuk',hasB?fmt(m.n_arr,0):null,'unit','Kedatangan di jendela ukur '+fmt(v.win,0)+' jam (setelah warm-up)'],
    ['Perangkat selesai diproses',m.n_done!=null?fmt(m.n_done,0):fmt(v.thr_uh*v.win,0),'unit','Selesai proses di jendela ukur. Berbeda dari jumlah masuk'],
    ['WIP awal jendela',hasB?fmt(m.n_wip0,0):null,'unit','Belum selesai ketika warm-up berakhir'],
    ['WIP akhir',fmt(v.backlog,0),'unit','Belum selesai di akhir simulasi'],
    ['Massa masuk',hasB?fmt(MU(S,m.kg_arr)[0],dg):null,mu,'Massa perangkat yang masuk jendela'],
    ['Massa selesai diproses',fmt(MU(S,m.in_kg)[0],dg),mu,'Basis neraca massa batas A'],
    ['Waktu alir rata-rata',S.units.time==='jam'?fmt(v.flow,3):fmt(v.flow*60,1),S.units.time,'Antrean + proses sejak kedatangan'],
    ['Utilisasi meja bongkar',fmt(v.utilTab*100,1),'%','Waktu sibuk / (meja × jendela)'],
    ['Utilisasi operator inspeksi',fmt(v.utilInsp*100,1),'%','Waktu sibuk / (operator × jendela)'],
    ['Cu di fraksi PCB',fmt(m.cu_pcb_g/1000,0),'kg','Hanya PCB dan nonbesi terlacak'],
    ['Au di fraksi PCB',fmt(m.au_g,0),'g',S.sc==='S4'?'Lot tinggi '+fmt(m.au_hi,0)+' g; rendah '+fmt(m.au_lo,0)+' g':'Setelah susut 2%'],
    ['Identitas WIP',idn==null?null:fmt(idn,3),'unit','masuk + WIP awal − selesai − WIP akhir (harus 0)']];
   return div({},div({className:'g6'},T.map((x,i)=>div({key:i,className:'mini'},div({className:'mini-t'},x[0]),div({className:'mini-v'},x[1]==null?span({className:'na'},'n/a'):x[1],x[1]!=null?span({className:'kpi-u'},x[2]):null),div({className:'mini-s'},x[3])))),
    div({className:'g3'},[['Pendapatan material',eco.ok?fmt(eco.rev/1e6,2):null,'juta Rp','DATA GAP bila harga kosong'],['Konsumsi energi',env.ok?fmt(env.kwh,0):null,'kWh','DATA GAP bila daya kosong'],['Intensitas emisi',env.ok?fmt(env.emKg,4):null,'kgCO2e/kg','DATA GAP bila faktor emisi kosong']].map((x,i)=>div({key:i,className:'mini'},div({className:'mini-t'},x[0]),div({className:'mini-v'},x[1]==null?span({className:'na'},'n/a'):x[1],x[1]!=null?span({className:'kpi-u'},x[2]):null),div({className:'mini-s'},x[3])))),
    h('details',{className:'card kdef'},h('summary',null,'Definisi KPI, satuan, dan basis perhitungan'),div({className:'card-b'},h(Table,{head:['KPI','Definisi / rumus','Satuan','Penyebut / basis','Status data'],rows:[
     ['Throughput per shift','massa selesai diproses per jam × 8 jam','kg atau ton/shift','Jendela ukur setelah warm-up; 8 jam adalah asumsi',h(Badge,{t:SRC_LBL[v.src]})],
     ['Material retention performance','(massa selesai − susut penanganan) / massa selesai','%','Massa selesai; susut 2% asumsi. Bukan retensi unsur dan bukan ekstraksi',h(Badge,{t:'User Assumption'})],
     ['Work-in-process (WIP akhir)','perangkat yang masuk tetapi belum selesai di akhir simulasi','unit','Antrean + sedang diproses',h(Badge,{t:SRC_LBL[v.src]})],
     ['Perangkat masuk','kedatangan selama jendela ukur','unit','Tidak sama dengan perangkat selesai',h(Badge,{t:SRC_LBL[v.src]})],
     ['Perangkat selesai diproses','perangkat yang selesai proses selama jendela ukur','unit','Termasuk perangkat dari WIP awal',h(Badge,{t:SRC_LBL[v.src]})],
     ['Identitas WIP','masuk + WIP awal − selesai − WIP akhir','unit','Harus 0 pada setiap replikasi',h(Badge,{t:'Calculated Result'})],
     ['Waktu alir','waktu keluar − waktu kedatangan, rerata unit selesai','jam atau menit','Antrean + proses; waktu antrean murni tidak dicatat terpisah',h(Badge,{t:SRC_LBL[v.src]})],
     ['Utilisasi stasiun','waktu sibuk / (kapasitas paralel × jendela ukur)','%','Meja bongkar, operator inspeksi, operator uji mutu',h(Badge,{t:SRC_LBL[v.src]})],
     ['Partial operating margin','pendapatan − tenaga kerja − biaya variabel yang diisi','juta Rp','Hanya dihitung bila semua harga dan upah diisi',h(Badge,{t:'Not Available'})],
     ['Energi dan emisi','utilisasi × daya × waktu; × faktor emisi','kWh; kgCO2e/kg','Hanya dihitung bila daya, faktor, sumber, dan tahun diisi',h(Badge,{t:'Not Available'})]]}))))})(),
  div({className:'g-main'},
   h(Card,{title:'Performa fasilitas (hasil penelitian)',sub:'Stasiun yang termasuk model: inspeksi, meja bongkar, uji mutu PCB',right:h(Badge,{t:SRC_LBL[v.src]})},
    div({className:'stations'},rows.map(r=>div({key:r.id,className:cx('stn',!r.active&&'off'),onClick:()=>D({t:'set',v:{sel:Object.assign({},S.sel,{station:r.id}),page:'ops'}})},
     div({className:'stn-h'},div(div({className:'stn-id'},r.id,span({className:'stn-nm'},r.name)),div({className:'stn-d'},r.desc)),span({className:cx('tag','t-'+stState(r))},h(StatusDot,{s:stState(r)}),STX[stState(r)].split(' (')[0])),
     r.active?div(h(SegBar,{value:r.util,max:1,color:r.util>=.95?C.crit:r.util>=.85?C.warn:C.em}),
      div({className:'stn-g'},[['Utilisasi',fmt(r.util*100,1)+'%'],['Throughput',fmt(r.thr,1)+' unit/jam'],['Kapasitas nominal',fmt(r.cap,0)+' unit/jam'],['Cycle time rata-rata',fmt(r.mean,0)+' s'],['Operator/meja',r.c],['Antrean',r.queue!=null?fmt(r.queue,0)+' (WIP sistem)':'n/a']].map((x,i)=>div({key:i},div({className:'k'},x[0]),div({className:'v'},x[1]))))):div({className:'muted sm'},'Uji mutu PCB hanya aktif pada S4.'))))),
   div({className:'col-r'},
    h(Card,{title:'System overview'},div({className:'sysov'},h(Gauge,{value:v.utilTab,max:1,size:120,label:'utilisasi meja',color:v.utilTab>=.95?C.crit:C.em,seg:48}),
     div({className:'sysl'},[['Target pencapaian','Tidak ada target di dokumen'],['Kapasitas',v.utilTab>=.95?'Jenuh (≥ 95%)':'Ada ruang kapasitas'],['Kualitas material',v.enrich?'Pengayaan Au '+fmt(v.enrich,2)+'×':'Tanpa pemilahan mutu'],['Penutupan neraca massa','Galat < 1e-6 kg'],['Kelayakan ekonomi',eco.ok?(eco.margin<0?'Margin parsial negatif':'Margin parsial positif'):'Tidak dapat dinilai (DATA GAP)']].map((x,i)=>div({key:i,className:'sysrow'},span(x[0]),b_(x[1])))))),
    h(Card,{title:'MetaFlow recommendation',sub:'Model keputusan eksploratif; fungsi objektif belum ditetapkan'},
     div({className:'rec'},[['Skenario berantrean terendah',bestBl.k+' ('+fmt(bestBl.v.backlog,0)+' unit)'],['Alokasi operator',v.tables+' meja bongkar, '+RD.n_insp+' inspeksi'+(RD.scen[S.sc].qs?', '+RD.n_qs+' uji mutu':'')],['Routing',RD.scen[S.sc].desc.split(': ')[1]||RD.scen[S.sc].desc],['Bottleneck',v.utilTab>=.95?'Meja bongkar ('+fmt(v.utilTab*100,1)+'%)':'Tidak ada stasiun ≥ 95%'],['Dampak retensi',S.sc==='S4'?'Lot mutu tinggi '+fmt(v.hi,0)+' ppm Au vs campuran '+fmt(v.grade,0)+' ppm':'Retensi massa sama pada semua skenario (susut 2%)'],['Trade-off ekonomi','Belum dapat dihitung tanpa harga fraksi'],['Alasan','Skenario dibandingkan pada antrean, waktu alir, dan pengayaan. Tidak ada skenario terbaik mutlak.']].map((x,i)=>div({key:i,className:'recrow'},div({className:'k'},x[0]),div({className:'v'},x[1]))),
     btn({className:'btn',onClick:()=>D({t:'set',v:{page:'decision'}})},'Buka Decision Engine'))))),
  h(Card,{title:'Facility status monitor',sub:'Hijau normal · kuning mendekati batas · merah critical · biru pemeliharaan · abu-abu tidak aktif atau tidak tersedia',right:h(Badge,{t:'Research Simulation'})},
   div({className:'tiles'},[...rows.map(r=>({n:r.id+' '+r.name,s:stState(r),v:r.active?fmt(r.util*100,1)+'%':'tidak aktif'})),...['Penerimaan','Penanganan baterai','Karantina','Penyimpanan hasil','Pengiriman'].map(n=>({n,s:'off',v:'tidak ada data'}))].map((t,i)=>div({key:i,className:'tile t-'+t.s},div({className:'tn'},t.n),div({className:'tv'},t.v)))),
   div({className:'legend'},['ok','warn','crit','maint','off'].map(k=>span({key:k},h('i',{style:{background:{ok:C.em,warn:C.warn,crit:C.crit,maint:C.info,off:C.off}[k]}}),{ok:'Normal',warn:'Mendekati batas',crit:'Critical',maint:'Pemeliharaan',off:'Tidak aktif/tidak tersedia'}[k])))))}
/* ----- SUPPLY & BATCH ----- */
const PROV=[['Aceh',0,0],['Sumatera Utara',1,1],['Riau',2,1],['Kepulauan Riau',3,0],['Sumatera Barat',1,2],['Jambi',2,2],['Bengkulu',1,3],['Sumatera Selatan',2,3],['Bangka Belitung',3,2],['Lampung',2,4],['Banten',3,5],['DKI Jakarta',4,5],['Jawa Barat',5,5],['Jawa Tengah',6,5],['DI Yogyakarta',6,6],['Jawa Timur',7,5],['Bali',8,5],['Nusa Tenggara Barat',9,5],['Nusa Tenggara Timur',10,5],['Kalimantan Barat',4,2],['Kalimantan Tengah',5,2],['Kalimantan Selatan',5,3],['Kalimantan Timur',6,1],['Kalimantan Utara',6,0],['Sulawesi Utara',9,0],['Gorontalo',8,1],['Sulawesi Tengah',8,2],['Sulawesi Barat',7,3],['Sulawesi Selatan',8,3],['Sulawesi Tenggara',9,3],['Maluku Utara',11,1],['Maluku',11,3],['Papua Barat Daya',11,2],['Papua Barat',12,2],['Papua',13,2],['Papua Tengah',13,3],['Papua Pegunungan',14,3],['Papua Selatan',14,4]];
const SOURCES=['Rumah tangga','Perkantoran','Institusi pendidikan','Pengepul','Lainnya'];
const COND=['Utuh','Rusak ringan','Rusak berat'],BATC=['Tidak ada','Baik','Menggembung/rusak','Tidak diketahui'],INSP=['Belum diinspeksi','Sudah diinspeksi'],TRACE=['Lengkap','Sebagian','Tidak ada'];
const BCOLS=['id','date','prov','source','device','qty','mass','cond','batt','damage','insp','trace','dest'];
const BHEAD=['Batch ID','Tanggal','Wilayah','Sumber','Jenis','Jumlah','Massa (kg)','Kondisi','Baterai','Kerusakan (0-3)','Inspeksi','Traceability','Tujuan downstream'];
const newBatch=(S)=>({id:'B-'+String(S.batches.length+1).padStart(3,'0'),date:'2026-12-15',prov:'Jawa Timur',source:'Rumah tangga',device:'Desktop',qty:10,mass:100,cond:'Utuh',batt:'Tidak ada',damage:0,insp:'Belum diinspeksi',trace:'Lengkap',dest:''});
function BatchForm({init,onSave,onCancel}){const[b,setB]=useState(init);const set=(k,v)=>setB(Object.assign({},b,{[k]:v}));
 const sel=(k,o)=>h('select',{value:b[k],onChange:e=>set(k,e.target.value)},o.map(x=>h('option',{key:x},x)));
 const nominal=b.qty*RD.mass_kg[b.device];
 return div({className:'form'},
  h(Field,{label:'Batch ID'},h('input',{value:b.id,onChange:e=>set('id',e.target.value)})),h(Field,{label:'Tanggal penerimaan'},h('input',{type:'date',value:b.date,onChange:e=>set('date',e.target.value)})),
  h(Field,{label:'Wilayah asal'},sel('prov',PROV.map(p=>p[0]))),h(Field,{label:'Sumber limbah'},sel('source',SOURCES)),
  h(Field,{label:'Jenis perangkat'},sel('device',RD.dev)),h(Field,{label:'Jumlah perangkat'},h(Num,{v:b.qty,on:v=>set('qty',v),min:0})),
  h(Field,{label:'Massa total (kg)',hint:'Massa nominal model untuk jumlah ini: '+fmt(nominal,1)+' kg (ASUMSI MODEL)'},h(Num,{v:b.mass,on:v=>set('mass',v),min:0})),h(Field,{label:'Kondisi perangkat'},sel('cond',COND)),
  h(Field,{label:'Kondisi baterai'},sel('batt',BATC)),h(Field,{label:'Tingkat kerusakan (0 sampai 3)'},h(Num,{v:b.damage,on:v=>set('damage',v),min:0,max:3,step:1})),
  h(Field,{label:'Status inspeksi'},sel('insp',INSP)),h(Field,{label:'Status traceability'},sel('trace',TRACE)),
  h(Field,{label:'Tujuan downstream recycler',hint:'Isi sendiri. Sistem tidak menyediakan nama mitra.'},h('input',{value:b.dest,placeholder:'kosong = belum ditentukan',onChange:e=>set('dest',e.target.value)})),
  div({className:'form-a'},btn({className:'btn pri',onClick:()=>onSave(b)},'Simpan batch'),btn({className:'btn',onClick:onCancel},'Batal')))}
const parseCSV=(t)=>{const rows=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'&&t[i+1]==='"'){c+='"';i++}else if(ch==='"')q=false;else c+=ch}else if(ch==='"')q=true;else if(ch===','||ch===';'){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.length>1||r[0]!=='')rows.push(r);r=[]}else c+=ch}if(c!==''||r.length){r.push(c);rows.push(r)}return rows};
function Supply(){const[S,D]=useS();const[q,setQ]=useState(''),[fp,setFp]=useState(''),[fs,setFs]=useState(''),[form,setForm]=useState(null);
 const list=S.batches.filter(b=>(!fp||b.prov===fp)&&(!fs||b.source===fs)&&(!q||JSON.stringify(b).toLowerCase().includes(q.toLowerCase())));
 const byProv={};S.batches.forEach(b=>{byProv[b.prov]=(byProv[b.prov]||0)+Number(b.mass||0)});const mxm=Math.max(1,...Object.values(byProv));
 const demo=()=>{D({t:'setBatches',b:[...S.batches,...DEMO_B.filter(x=>!S.batches.some(y=>y.id===x.id))]});D({t:'set',v:{ab:S.ab||'DEMO-1',toast:'Batch demo dimuat (data ilustratif). DEMO-3 sengaja berbaterai rusak.'}})};
 const imp=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const rows=parseCSV(String(rd.result));const hd=rows[0].map(x=>x.trim());const out=[];
   rows.slice(1).forEach(r=>{const o={};BCOLS.forEach((k,i)=>{const j=hd.indexOf(BHEAD[i]);o[k]=j>=0?r[j]:''});if(o.id){o.qty=Number(o.qty)||0;o.mass=Number(o.mass)||0;o.damage=Number(o.damage)||0;out.push(Object.assign(newBatch(S),o,{prov:PROV.some(p=>p[0]===o.prov)?o.prov:'Jawa Timur',device:RD.dev.includes(o.device)?o.device:'Desktop'}))}});
   D({t:'setBatches',b:[...S.batches,...out]});D({t:'set',v:{toast:out.length+' batch diimpor dari CSV.'}})};rd.readAsText(f);e.target.value=''};
 const open=S.sel.batch&&S.batches.find(b=>b.id===S.sel.batch);
 const tot=S.batches.reduce((a,b)=>a+Number(b.mass||0),0);
 return div({className:'page'},h(ModeBanner),h(PH,{title:'Supply & Batch Tracking',sub:'Pencatatan batch masuk. Data pengguna masuk ke Scenario Exploration dan tidak mengubah dataset penelitian.'},h(Badge,{t:'User Assumption'})),
  S.mode==='research'?h(Note,{kind:'warn',title:'Mode Research Results:'},'dataset riset tidak memuat batch lapangan. Batch yang Anda catat tersimpan sebagai data eksplorasi dan tidak dipakai pada hasil riset.'):null,
  div({className:'g-2'},
   h(Card,{title:'Pemilih provinsi (kartogram)',sub:'Bukan peta geografis: GeoJSON batas wilayah tidak tersedia pada artifact ini. Klik provinsi untuk memfilter.'},
    h('svg',{viewBox:'0 0 620 270',width:'100%',role:'img','aria-label':'kartogram provinsi'},PROV.map(([n,cx_,cy])=>{const m=byProv[n]||0,x=10+cx_*40,y=8+cy*36,on=fp===n;
     return h('g',{key:n,onClick:()=>setFp(on?'':n),style:{cursor:'pointer'}},h('title',null,n+(m?': '+fmt(m,0)+' kg tercatat':': belum ada batch')),h('rect',{x,y,width:37,height:33,rx:5,fill:m?`rgba(22,135,107,${.25+.7*m/mxm})`:'#EAF1ED',stroke:on?C.forest:'#CBD8D0',strokeWidth:on?2.2:1}),h('text',{x:x+18.5,y:y+20,textAnchor:'middle',fontSize:7.5,fill:C.char},n.split(' ').map(w=>w[0]).join('').slice(0,3)))})),
    div({className:'hint'},fp?'Filter wilayah: '+fp:'Semua wilayah. Provinsi berwarna memiliki batch tercatat. Lokasi mitra dan volume aktual tidak ditampilkan karena tidak ada di dokumen.')),
   h(Card,{title:'Alur material',sub:'Dari sumber ke fasilitas ke downstream'},
    S.batches.length?h(Sankey,{cols:[SOURCES.map(s=>({id:'s_'+s,label:s,c:C.sage})).filter(n=>S.batches.some(b=>'s_'+b.source===n.id)),[{id:'fac',label:'Fasilitas pemilahan',c:C.forest}],[...new Set(S.batches.map(b=>b.dest||'Belum ditentukan'))].map(d=>({id:'d_'+d,label:d,c:d==='Belum ditentukan'?C.off:C.em}))],
     links:[...SOURCES.map(s=>({s:'s_'+s,t:'fac',v:S.batches.filter(b=>b.source===s).reduce((a,b)=>a+Number(b.mass||0),0)})).filter(l=>l.v>0),...[...new Set(S.batches.map(b=>b.dest||'Belum ditentukan'))].map(d=>({s:'fac',t:'d_'+d,v:S.batches.filter(b=>(b.dest||'Belum ditentukan')===d).reduce((a,b)=>a+Number(b.mass||0),0)})).filter(l=>l.v>0)],w:520,ht:220,unit:'kg'}):Empty({title:'Belum ada batch',children:'Tambah batch atau muat batch demo untuk melihat alur distribusi.'}))),
  h(Card,{title:'Batch tercatat ('+list.length+' dari '+S.batches.length+', total '+fmt(tot,1)+' kg)',right:div({className:'row'},
    div({className:'srch'},h(Ic,{n:'search',s:14}),h('input',{placeholder:'Cari batch',value:q,onChange:e=>setQ(e.target.value)})),
    h('select',{value:fs,onChange:e=>setFs(e.target.value)},h('option',{value:''},'Semua sumber'),SOURCES.map(s=>h('option',{key:s},s))),
    btn({className:'btn pri',onClick:()=>setForm({mode:'add',b:newBatch(S)})},h(Ic,{n:'plus',s:14}),'Add batch'),
    btn({className:'btn',onClick:demo},'Muat batch demo'),
    h('label',{className:'btn'},'Import CSV',h('input',{type:'file',accept:'.csv,text/csv',hidden:true,onChange:imp})),
    btn({className:'btn',onClick:()=>exportFile(S,D,'metaflow_batches.csv',csvOf([BHEAD,...S.batches.map(b=>BCOLS.map(k=>b[k]))]),'text/csv')},'Export CSV'))},
   form?div({className:'inline-form'},h(BatchForm,{init:form.b,onCancel:()=>setForm(null),onSave:b=>{if(!b.id){D({t:'set',v:{toast:'Batch ID wajib diisi.'}});return}if(form.mode==='add'&&S.batches.some(x=>x.id===b.id)){D({t:'set',v:{toast:'Batch ID sudah dipakai.'}});return}D({t:form.mode==='add'?'addBatch':'editBatch',b});setForm(null)}})):null,
   h(Table,{head:['Batch','Tanggal','Wilayah','Sumber','Jenis','Jml','Massa (kg)','Inspeksi','Trace','Aksi'],empty:'Belum ada batch. Format CSV impor memakai judul kolom yang sama dengan ekspor.',rows:list.map(b=>[b_(b.id+(S.ab===b.id?' ●':'')),b.date,b.prov,b.source,b.device,b.qty,fmt(b.mass,1),b.insp,b.trace,div({className:'row'},btn({className:'ib',title:'Jadikan batch aktif di semua modul','aria-label':'Jadikan batch aktif',onClick:()=>D({t:'set',v:{ab:b.id,toast:'Batch '+b.id+' menjadi batch aktif di semua modul.'}})},h(Ic,{n:'check',s:14})),btn({className:'ib',title:'Detail',onClick:()=>D({t:'set',v:{sel:Object.assign({},S.sel,{batch:b.id})}})},h(Ic,{n:'search',s:14})),btn({className:'ib',title:'Edit',onClick:()=>setForm({mode:'edit',b})},h(Ic,{n:'edit',s:14})),btn({className:'ib',title:'Hapus',onClick:()=>D({t:'delBatch',id:b.id})},h(Ic,{n:'trash',s:14})))])})),
  open?div({className:'drawer'},div({className:'drawer-h'},b_('Batch '+open.id),btn({className:'ib',onClick:()=>D({t:'set',v:{sel:Object.assign({},S.sel,{batch:null})}})},h(Ic,{n:'x',s:16}))),
   div({className:'drawer-b'},BCOLS.map((k,i)=>div({key:k,className:'kv'},span(BHEAD[i]),b_(String(open[k]||'-')))),
    div({className:'kv'},span('Massa nominal model'),b_(fmt(open.qty*RD.mass_kg[open.device],1)+' kg')),
    div({className:'kv'},span('Au PCB diperkirakan'),b_(fmt(open.qty*RD.mass_kg[open.device]*RD.comp[open.device].pcb*(RD.au[open.device][0]+RD.au[open.device][1])/2/1000,1)+' g (titik tengah rentang, ASUMSI)')),
    open.batt==='Menggembung/rusak'?h(Note,{kind:'crit',title:'Bahaya:'},'baterai rusak harus masuk rute penanganan baterai terpisah (dokumen).'):null,
    div({className:'row'},btn({className:'btn pri',onClick:()=>D({t:'set',v:{page:'decision',ab:open.id,sel:Object.assign({},S.sel,{batch:open.id})}})},'Ke Decision Engine'),btn({className:'btn',onClick:()=>D({t:'set',v:{page:'passport',ab:open.id,sel:Object.assign({},S.sel,{batch:open.id})}})},'Material Passport')))):null)}
/* ----- MATERIAL IDENTIFICATION ----- */
function Ident(){const[S,D]=useS();const[dv0,setDv0]=useState('Desktop');const ab0=activeBatch(S);const dv=ab0?ab0.device:dv0;const setDv=x=>{D({t:'set',v:{ab:null}});setDv0(x)};const c=RD.comp[dv];
 const ES=[['Printed Circuit Board','pcb'],['Logam besi','ferrous'],['Aluminium dan nonbesi','nonfer'],['Plastik','plastic'],['Baterai','battery'],['Kaca dan layar','glass'],['Lainnya/residu','other']];
 const parts=ES.map(([n,k])=>({n,v:c[k]*RD.mass_kg[dv]})).filter(x=>x.v>0);
 return div({className:'page'},h(PH,{title:'Material Identification',sub:'Komposisi komponen fisik dipisahkan dari komposisi unsur kimia. tidak ada AI vision, XRF otomatis, atau sensor aktual.'},h(Badge,{t:'Literature Data'})),h(BatchBar,{note:'Memilih jenis perangkat secara manual melepas batch aktif.'}),
  div({className:'g-2'},
   h(Card,{title:'Komposisi komponen per perangkat',sub:'Basis massa: kg per unit perangkat',right:h(Seg,{opts:RD.dev.map(d=>[d,d]),v:dv,on:setDv})},
    h(Stack,{parts,unit:'kg'}),
    div({className:'hint'},'Massa nominal '+RD.mass_kg[dv]+' kg/unit. Status: '+(['Desktop','Phone','Smartphone'].includes(dv)?'DATA LITERATUR / PERLU VERIFIKASI (Desktop massa dan fraksi, Phone fraksi)':'ASUMSI MODEL'))),
   h(Card,{title:'Diagram komponen (konseptual)',sub:'Posisi material pada perangkat. Bukan gambar teknik.'},
    h('svg',{viewBox:'0 0 420 230',width:'100%',role:'img','aria-label':'diagram komponen konseptual'},
     [['Casing / besi','ferrous',30,C.sage],['Plastik','plastic',60,'#C9DCD2'],['Kaca / layar','glass',90,'#BFD7E6'],['Baterai','battery',120,C.warn],['PCB','pcb',150,C.em],['Nonbesi','nonfer',180,C.forest]].map(([n,k,y,col],i)=>h('g',{key:k,transform:`translate(${i*8},${-i*4})`},
      h('path',{d:`M60,${y+30} l170,0 l60,-24 l-170,0 z`,fill:col,opacity:c[k]>0?.95:.25,stroke:'#fff'}),h('path',{d:`M60,${y+30} l170,0 l0,10 l-170,0 z`,fill:col,opacity:c[k]>0?.7:.2}),
      h('text',{x:300,y:y+20,fontSize:10,fill:C.char},n+(c[k]>0?' '+fmt(c[k]*100,1)+'%':' (tidak ada)'))))))),
  h(Card,{title:'Tabel klasifikasi material',sub:'Fraksi massa komponen per jenis perangkat (jumlah baris = 100%)'},
   h(Table,{head:['Perangkat','Porsi unit','Massa kg','Besi','PCB','Nonbesi','Plastik','Baterai','Kaca','Lainnya','Status'],rows:RD.dev.map(d=>[b_(d),fmt(RD.mix[d]*100,0)+'%',RD.mass_kg[d],...['ferrous','pcb','nonfer','plastic','battery','glass','other'].map(k=>fmt(RD.comp[d][k]*100,1)+'%'),h(Badge,{t:['Desktop','Phone','Smartphone'].includes(d)?'Literature Data':'User Assumption'})])})),
  h(Card,{title:'Komposisi unsur',sub:'Cu dan Au tersedia pada dokumen riset. Fe, Al, Ni, Ag tidak dimodelkan sebagai unsur.'},
   h(Table,{head:['Parameter','Nilai (perangkat '+dv+')','Satuan','Basis massa','Sumber','Metode identifikasi','Ketidakpastian'],rows:[
    ['Au pada PCB',RD.au[dv][0]+' sampai '+RD.au[dv][1],'ppm (g/t)','massa PCB','Dokumen induk; '+(['Desktop','Phone','Smartphone'].includes(dv)?'literatur':'asumsi'),'Rentang model (seragam), bukan pengukuran','Rentang ± '+fmt((RD.au[dv][1]-RD.au[dv][0])/(RD.au[dv][0]+RD.au[dv][1])*100,0)+'% dari titik tengah'],
    ['Cu pada PCB',fmt(RD.cu_pcb[dv]*100,1),'% massa','massa PCB','Dokumen induk','Fraksi tetap model','Tidak dikuantifikasi'],
    ['Cu pada logam nonbesi',fmt(RD.cu_nf*100,0),'% massa','massa nonbesi','ASUMSI MODEL','Fraksi tetap model','Tidak dikuantifikasi'],
    ['Ag, Fe, Al, Ni (unsur)','Not Available','-','-','Tidak dimodelkan','-','-']].map(r=>r.map((x,i)=>i===1&&x==='Not Available'?h(Badge,{t:'Not Available'}):x))})),
  div({className:'g-2'},
   h(Card,{title:'Indikator bahaya material'},RD.dev.filter(d=>RD.comp[d].battery>0).map(d=>div({key:d,className:'hz'},h(Ic,{n:'alert',s:15,c:C.crit}),div(b_(d+': baterai '+fmt(RD.comp[d].battery*100,1)+'% massa'),div({className:'sm muted'},'Rute baterai dipisah pada gerbang awal (dokumen induk). Baterai rusak/menggembung tidak boleh dibongkar di meja biasa.')))),div({className:'sm muted'},'Bahaya lain (misalnya kaca CRT) tidak diklasifikasikan karena dokumen riset tidak memuat datanya.')),
   h(Card,{title:'Identifikasi batch'},S.batches.length?h(Table,{head:['Batch','Jenis','Jumlah','Komposisi dominan','Au PCB perkiraan (g)'],rows:S.batches.map(b=>{const cc=RD.comp[b.device],top=Object.entries(cc).sort((a,c2)=>c2[1]-a[1])[0];return[b.id,b.device,b.qty,top[0]+' '+fmt(top[1]*100,0)+'%',fmt(b.qty*RD.mass_kg[b.device]*cc.pcb*(RD.au[b.device][0]+RD.au[b.device][1])/2/1000,1)]})}):Empty({title:'Belum ada batch',children:'Catat batch di Supply & Batch Tracking untuk identifikasi per batch.'}))))}
/* ----- QUALITY PREDICTION ----- */
function Quality(){const[S,D]=useS();const[dv0,setDv0]=useState('LCD');const[n0,setN0]=useState(100);const ab=activeBatch(S);const dv=ab?ab.device:dv0,n=ab?ab.qty:n0;const setDv=x=>{D({t:'set',v:{ab:null}});setDv0(x)},setN=x=>{D({t:'set',v:{ab:null}});setN0(x)};const qi=ab?batchInspection(S,ab):null;
 const a=RD.au[dv],mid=(a[0]+a[1])/2,hi=RD.high.includes(dv),unc=(a[1]-a[0])/2/mid;const kgP=RD.mass_kg[dv]*RD.comp[dv].pcb;
 const auG=n*kgP*mid/1000;const pm=S.expo.pmis;
 const o=RD.oat.find(x=>x.name==='Salah klasifikasi');
 return div({className:'page'},h(PH,{title:'Quality Prediction',sub:'Estimasi berbasis aturan (rule-based) dari model riset. Bukan model statistik terlatih.'},h(Badge,{t:'User Assumption'})),h(BatchBar,{note:'Mengubah jenis atau jumlah secara manual melepas batch aktif.'}),
  h(Note,{kind:'warn',title:'Pendekatan ilustratif:'},'dokumen riset tidak memuat model prediksi yang dilatih dan divalidasi. Karena itu tidak ada akurasi, R-squared, RMSE, atau interval kepercayaan prediksi di halaman ini.'),
  div({className:'g-2'},
   h(Card,{title:'Masukan',right:null},h(Field,{label:'Jenis perangkat'},h(Seg,{opts:RD.dev.map(d=>[d,d]),v:dv,on:setDv})),h(Field,{label:'Jumlah perangkat'},h(Num,{v:n,on:setN,min:1})),
    h(Field,{label:'Probabilitas salah klasifikasi (ASUMSI MODEL 5%)'},h(Num,{v:pm,on:v=>D({t:'expo',v:{pmis:v}}),min:0,max:.5,step:.01}))),
   h(Card,{title:'Hasil estimasi',sub:'Untuk '+n+' unit '+dv,right:h(Badge,{t:'User Assumption'})},
    div({className:'rec'},[...(qi&&num(qi.measured)!=null?[['Kadar terukur batch (input QC)',fmt(num(qi.measured),1)+' ppm Au; status '+qi.status]]:[]),['Kelas mutu PCB diprediksi',hi?'Lot mutu tinggi (aturan model: LCD, Phone, Smartphone)':'Lot mutu rendah'],['Kadar Au PCB diperkirakan',fmt(mid,0)+' ppm (rentang '+a[0]+' sampai '+a[1]+')'],['Massa Au di PCB diperkirakan',fmt(auG,1)+' g (sebelum susut 2%)'],['Retensi yang diharapkan','98% massa (susut penanganan ASUMSI); retensi unsur tidak dimodelkan'],['Risiko kontaminasi','Not Available: tidak ada data kontaminan di dokumen'],['Risiko salah-lot',fmt(pm*100,1)+'% unit berpindah ke lot yang salah'],['Ketidakpastian mutu','Rentang ± '+fmt(unc*100,0)+'% dari titik tengah'],['Inspeksi yang disarankan',unc>.3||dv==='Laptop'?'Uji mutu PCB (S4) karena rentang kadar lebar':'Inspeksi masuk standar cukup; uji mutu opsional']].map((x,i)=>div({key:i,className:'recrow'},div({className:'k'},x[0]),div({className:'v'},x[1]))))),
   ),
  h(Card,{title:'Evaluasi yang ada: sensitivitas salah klasifikasi',sub:'Hasil simulasi sintetik S4, 10 replikasi. Ini sensitivitas model, bukan akurasi prediksi.'},
   h(Bars,{groups:['Salah klasifikasi 0%','Dasar 5%','Salah klasifikasi 15%'],series:[{name:'Rasio pengayaan Au',vals:[o.en_b,RD.base.en,o.en_a]}],unit:'rasio',w:560,ht:200,fmtv:v=>fmt(v,2)}),
   div({className:'hint'},'Keterbatasan: waktu dan kadar Au adalah asumsi; pengayaan turun dari '+fmt(o.en_b,2)+' ke '+fmt(o.en_a,2)+' bila salah klasifikasi naik ke 15%.')))}
/* ----- DECISION ENGINE ----- */
const OBJ=[['thr','Maksimalkan throughput',true],['ret','Maksimalkan retensi material target',true],['cost','Minimalkan biaya pemrosesan',false],['wait','Minimalkan waktu tunggu',true],['en','Minimalkan konsumsi energi',false],['bal','Kinerja seimbang',true]];
function routeModel(dv,S){const mu=RD.tdis[dv].reduce((a,b)=>a+b,0)/3,sel=RD.sel_types.includes(dv);
 const m=RD.mass_kg[dv],c=RD.comp[dv],au=(RD.au[dv][0]+RD.au[dv][1])/2;const aug=m*c.pcb*au/1e6*1000;
 const val=(m*c.pcb*au/1e6*1000*60+m*(c.nonfer*3+c.ferrous*.3+c.battery*.5));
 const R=[{k:'S0',n:'Bongkar penuh, FIFO',t:mu,app:true},{k:'S2',n:'Bongkar selektif',t:mu*RD.sel_time,app:sel,why:sel?'':'Hanya Desktop, CRT, Laptop'},{k:'S3',n:'Prioritas nilai per detik',t:mu,app:true,vps:val/mu},{k:'S4',n:'Prioritas + uji mutu PCB',t:mu+KIT.qs.mean,app:true,vps:val/mu,lot:RD.high.includes(dv)?'lot tinggi':'lot rendah'}];
 return{R,aug,val,mu}}
function Decision(){const[S,D]=useS();const[dv,setDv]=useState('LCD'),[n,setN]=useState(50),[obj,setObj]=useState('bal'),[done,setDone]=useState(null);
 const b=activeBatch(S);const dev=b?b.device:dv,qty=b?b.qty:n;
 const PR=pickRoute(S,dev,obj);const{M,views,have,cand,best,alt}=PR;
 const steps=['Input batch','Karakterisasi material','Estimasi mutu','Keputusan routing','Evaluasi kapasitas','Umpan balik mutu'];
 const insp=S.inspections.find(i=>i.batch===(b&&b.id));const act=done?5:b||dev?3:0;
 return div({className:'page'},h(ModeBanner),h(PH,{title:'Decision Engine',sub:'Inti novelty MetaFlow: routing material berdasar mutu, kapasitas, dan umpan balik. Model eksploratif.'},h(Badge,{t:'User Assumption'})),
  h(Card,{title:'Alur keputusan'},div({className:'flow'},steps.map((s,i)=>div({key:s,className:cx('fstep',i<=act&&'on',i===act&&'cur')},div({className:'fn'},i+1),div(s))))),
  div({className:'g-2'},
   h(Card,{title:'Panel masukan keputusan'},
    h(Field,{label:'Sumber masukan'},h('select',{value:b?b.id:'',onChange:e=>D({t:'set',v:{ab:e.target.value||null}})},h('option',{value:''},'Manual'),S.batches.map(x=>h('option',{key:x.id,value:x.id},x.id+' · '+x.device)))),
    !b?div({className:'row'},h(Seg,{opts:RD.dev.map(d=>[d,d]),v:dv,on:setDv}),h(Num,{v:n,on:setN,min:1,w:80})):null,
    div({className:'rec'},[['Komposisi material',Object.entries(RD.comp[dev]).filter(x=>x[1]>0).slice(0,4).map(x=>x[0]+' '+fmt(x[1]*100,0)+'%').join(', ')+'…'],['Kadar Au target',RD.au[dev][0]+' sampai '+RD.au[dev][1]+' ppm'],['Retensi diperkirakan','98% massa (ASUMSI)'],['Waktu proses meja',fmt(M.mu,0)+' s/unit'],['Ketersediaan operator',RD.n_insp+' inspeksi, '+RD.n_qs+' uji mutu'],['Kapasitas stasiun',(views.S0?views.S0.tables:22)+' meja (S0)'],['Panjang antrean',have?fmt(views[S.sc]?.backlog,0)+' unit WIP ('+S.sc+')':'n/a'],['Status bahaya',RD.comp[dev].battery>0?'Ada baterai: rute baterai terpisah':'Tidak ada baterai pada komposisi'],['Biaya pemrosesan',span({className:'na'},'Not Available')],['Nilai material diharapkan',fmt(M.aug*qty,1)+' g Au di PCB (nilai Rp tidak dihitung: DATA GAP harga)']].map((x,i)=>div({key:i,className:'recrow'},div({className:'k'},x[0]),div({className:'v'},x[1]))))),
   h(Card,{title:'Objective selector',sub:'Fungsi objektif belum ditetapkan di dokumen: semua opsi ini eksploratif.'},
    OBJ.map(([k,l,av])=>div({key:k,className:cx('obj',obj===k&&'on',!av&&'dis'),onClick:()=>av&&setObj(k)},h('input',{type:'radio',readOnly:true,checked:obj===k,disabled:!av}),span(l),!av?h(Badge,{t:'Not Available'}):null)),
    div({className:'hint'},'Biaya dan energi dinonaktifkan karena datanya DATA GAP. Pembobotan "seimbang" memakai rata-rata peringkat sederhana.'))),
  b&&b.batt==='Menggembung/rusak'?h(Note,{kind:'crit',title:'Rute bahaya:'},'batch '+b.id+' berbaterai rusak. Aturan keselamatan dokumen: masuk penanganan baterai terpisah dahulu, bukan rute optimasi di bawah.'):null,
  !have?h(NeedRun):h(Card,{title:'Matriks keputusan: alternatif routing',sub:'Setiap baris adalah skenario S0 sampai S4 yang didefinisikan dokumen. S1 (tambah meja) bukan keputusan routing.',right:h(Badge,{t:S.mode==='research'?'Research Simulation':'User Assumption'})},
   h(Table,{head:['Rute','Skenario','Waktu di meja (s)','Waktu alir sistem (jam)','WIP (unit)','Hasil lot','Keterangan'],rows:M.R.map(r=>{const v=views[r.k];return[r.k===best?.k?b_(r.n+' ★'):r.n,r.k,r.app?fmt(r.t,0):'n/a',v?fmt(v.flow,2):'n/a',v?fmt(v.backlog,0):'n/a',r.lot||'campuran',r.app?(r.k==='S4'&&v?'Pengayaan Au '+fmt(v.enrich,2)+'×':''):'Tidak berlaku: '+r.why]})}),
   best?div({className:'rec big'},div({className:'recrow'},div({className:'k'},'Rute yang direkomendasikan'),div({className:'v'},b_(best.n+' ('+best.k+')'))),
    div({className:'recrow'},div({className:'k'},'Alasan'),div({className:'v'},{thr:'Waktu di meja terendah untuk jenis perangkat ini.',wait:'Waktu alir sistem terendah di antara rute yang berlaku.',ret:best.k==='S4'?'Hanya S4 memisahkan lot mutu tinggi sehingga Au terkonsentrasi.':'Tidak ada rute yang memisahkan lot; retensi massa identik.',bal:'Peringkat rata-rata terbaik pada waktu meja, waktu alir, WIP, dan pengayaan.'}[obj])),
    div({className:'recrow'},div({className:'k'},'Alternatif'),div({className:'v'},alt.map(a=>a.k+' ('+a.n+')').join('; ')||'-')),
    div({className:'recrow'},div({className:'k'},'Kendala kapasitas'),div({className:'v'},best.k==='S4'?'Uji mutu: '+RD.n_qs+' operator, utilisasi '+fmt(views.S4.utilQs*100,1)+'%; meja '+fmt(views.S4.utilTab*100,1)+'%':'Meja bongkar utilisasi '+fmt(views[best.k].utilTab*100,1)+'%')),
    div({className:'recrow'},div({className:'k'},'Risiko kehilangan material'),div({className:'v'},'Susut penanganan 2% pada semua rute; salah-lot '+fmt(S.expo.pmis*100,0)+'% pada S4')),
    div({className:'recrow'},div({className:'k'},'Potensi peningkatan nilai'),div({className:'v'},best.k==='S4'?'Kadar Au lot tinggi '+fmt(views.S4.hi,0)+' ppm vs campuran '+fmt(views.S4.grade,0)+' ppm. Nilai Rp: DATA GAP.':'Tidak ada pemisahan lot; peningkatan nilai tidak terukur.')),
    div({className:'recrow'},div({className:'k'},'Konsekuensi ekonomi'),div({className:'v'},'Tidak dapat dihitung tanpa harga fraksi dan biaya (lihat Economic Analysis).')),
    div({className:'recrow'},div({className:'k'},'Ketidakpastian'),div({className:'v'},'Waktu proses dan kadar Au adalah asumsi; hasil simulasi sintetik, bukan validasi lapangan.'))):Empty({title:'Tidak ada rute tersedia',children:'Jalankan simulasi eksplorasi untuk skenario terkait.'}),
   best?div({className:'row'},btn({className:'btn pri',disabled:!b,title:b?'':'Pilih batch tercatat untuk menerapkan',onClick:()=>{D({t:'decide',d:{time:new Date().toISOString().slice(0,16).replace('T',' '),batch:b.id,route:best.k+' '+best.n,objective:OBJ.find(o=>o[0]===obj)[1],by:'persetujuan manusia'}});setDone(best.k);D({t:'set',v:{toast:'Rekomendasi disetujui dan dicatat untuk batch '+b.id+' (ilustratif).'}})}},h(Ic,{n:'check',s:14}),'Setujui dan terapkan pada batch ilustratif'),!b?span({className:'sm muted'},'Pilih batch tercatat untuk memerlukan persetujuan manusia dan mencatat keputusan.'):null):null),
  h(Card,{title:'Riwayat keputusan dan umpan balik mutu'},S.decisions.length?h(Table,{head:['Waktu','Batch','Rute','Objektif','Disetujui'],rows:S.decisions.map(d=>[d.time,d.batch,d.route,d.objective,d.by])}):Empty({title:'Belum ada keputusan',children:'Keputusan yang disetujui dan hasil inspeksi di Quality Control muncul di sini.'}),
   S.inspections.length?h(Table,{head:['Batch','Status mutu','Dasar keputusan','Alasan reprocessing'],rows:S.inspections.map(i=>[i.batch,i.status,i.basis,i.reason||'-'])}):null))}
