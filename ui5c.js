/* ===== MetaFlow v2: Material Passport dengan QR berfungsi =====
   QR memakai pustaka qrcode-generator (MIT, Kazuhiko Arase), disertakan di berkas ini. */
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const fnv=s=>{let x=0x811c9dc5;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,0x01000193)}return(x>>>0).toString(16).padStart(8,'0')};
const ppEncode=o=>{const j=JSON.stringify(o);return b64u(j)+'.'+fnv(j)};
const ppDecode=t=>{try{const i=t.lastIndexOf('.');if(i<1)return null;const j=unb64u(t.slice(0,i));return{data:JSON.parse(j),ok:fnv(j)===t.slice(i+1)}}catch(e){return null}};
const PP_BASE='https://sunnihn.github.io/websmetalfl/';
const ppUrl=(S,o)=>(S.ppBase||PP_BASE).replace(/#.*$/,'')+'#pp='+ppEncode(o);
function qrModel(text){try{const q=qrcode(0,'M');q.addData(text,'Byte');q.make();const n=q.getModuleCount(),quiet=4;let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+='M'+(c+quiet)+','+(r+quiet)+'h1v1h-1z';return{n:n+2*quiet,d,modules:n}}catch(e){return null}}
const qrSvgStr=(m,px)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+m.n+' '+m.n+'" width="'+px+'" height="'+px+'" shape-rendering="crispEdges"><rect width="'+m.n+'" height="'+m.n+'" fill="#fff"/><path d="'+m.d+'" fill="#0B2B20"/></svg>';
function QR({text,size=176}){const m=useMemo(()=>qrModel(text),[text]);
 if(!m)return div({className:'qr-err'},'Data terlalu panjang untuk QR.');
 return h('svg',{viewBox:`0 0 ${m.n} ${m.n}`,width:size,height:size,shapeRendering:'crispEdges',role:'img','aria-label':'QR code paspor material; memuat data paspor di dalam tautan','data-modules':m.modules,className:'qrsvg'},h('rect',{width:m.n,height:m.n,fill:'#fff'}),h('path',{d:m.d,fill:'#0B2B20'}))}
const DS_FOR=(t)=>({'Measured Data':'Measured Data','Literature Data':'Literature Data','User Assumption':'User Assumption','Not Available':'Not Available','Calculated Result':'Calculated Result','Research Simulation':'Research Simulation'}[t]||t);
function ppLots(S){const L=[];const keep=1-RD.loss;
 S.batches.forEach(b=>{const i=batchInspection(S,b),pc=batchPcb(b),meas=i&&num(i.measured)!=null?num(i.measured):null;
  L.push({kind:'batch',id:'MF-'+b.id+'-PCB',label:b.id+' · PCB '+b.device+' ('+b.qty+' unit)',b,batch:b.id,device:b.device,qty:b.qty,origin:b.prov+' / '+b.source,cat:'Printed Circuit Board',mass:pc.pcbKg,grade:meas!=null?meas:pc.auMid,gradeKind:meas!=null?'terukur':'prediksi rule-based',au:meas!=null?pc.pcbKg*meas/1000:pc.auG,status:batchStatus(S,b),method:i&&i.method?i.method:null,insp:i,sc:S.sc,src:'E'})});
 if(S.mode==='research')SC.forEach(sc=>{const r=RES(sc);L.push({kind:'riset',id:'MF-'+sc+'-PCB',label:'Riset '+sc+' · fraksi PCB (lot campuran)',batch:'RISET-'+sc,origin:'Simulasi sintetik (tidak ada asal fisik)',cat:'Printed Circuit Board',mass:r.mass.pcb_kg,grade:r.grade,gradeKind:'simulasi',au:r.mass.au_g,status:'HOLD',method:'Simulasi',sc,src:'R'});
  if(sc==='S4'){L.push({kind:'riset',id:'MF-S4-PCB-TINGGI',label:'Riset S4 · lot PCB mutu tinggi',batch:'RISET-S4',origin:'Simulasi sintetik',cat:'PCB lot mutu tinggi',mass:r.mass.pcb_hi,grade:r.hi,gradeKind:'simulasi',au:r.mass.au_hi,status:'HOLD',method:'Simulasi',sc,src:'R'});L.push({kind:'riset',id:'MF-S4-PCB-RENDAH',label:'Riset S4 · lot PCB mutu rendah',batch:'RISET-S4',origin:'Simulasi sintetik',cat:'PCB lot mutu rendah',mass:r.mass.pcb_lo,grade:r.lo,gradeKind:'simulasi',au:r.mass.au_lo,status:'HOLD',method:'Simulasi',sc,src:'R'})}});
 return L}
const ppPayload=(S,L)=>{const o={v:1,id:L.id,b:L.batch,st:L.status,g:Math.round(L.grade||0),gk:{terukur:'t','prediksi rule-based':'p',simulasi:'s'}[L.gradeKind]||'s',m:Math.round(L.mass*10)/10,sc:L.sc,src:L.src,d:new Date().toISOString().slice(0,10)};if(L.device){o.dev=L.device;o.q=L.qty}if(L.method)o.mt=String(L.method).slice(0,40);if(L.b){o.tr=L.b.trace;o.dt=L.b.date}return o};
function ppHistory(S,L){const H=[];
 if(L.kind==='batch'){const b=L.b,i=L.insp;
  H.push([b.date,'Batch dicatat',b.qty+' × '+b.device+', '+fmt(b.mass,1)+' kg, '+b.prov+' / '+b.source+', kondisi '+b.cond,true,'Dicatat pengguna']);
  H.push(['-','Inspeksi masuk',b.insp,b.insp==='Sudah diinspeksi','Dicatat pengguna']);
  if(i)H.push([i.at||'waktu tidak dicatat','Inspeksi mutu','Metode: '+(i.method||'belum dicatat')+'; kadar terukur '+(i.measured===''||i.measured==null?'-':i.measured)+' ppm; status '+i.status,true,'Input QC pengguna']);
  S.decisions.filter(d=>d.batch===b.id).forEach(d=>H.push([d.time,'Keputusan routing',d.route+' · objektif '+d.objective+' · '+d.by,true,'Decision Engine (persetujuan manusia)']));
  H.push(['-','Quality control','Status '+L.status+(i?' · '+i.basis:' · belum ada inspeksi mutu'),L.status==='PASS','Aturan QC']);
  H.push(['-','Dispatch','Belum terjadi: tidak ada mitra atau downstream di dokumen',false,'-'])}
 else H.push(['-','Simulasi riset','Lot dihasilkan oleh simulasi sintetik '+L.sc+'; tidak ada asal fisik atau pengiriman',true,'Dataset riset']);
 return H}
function ppProv(S,L){const lit=L.device&&['Desktop','Phone','Smartphone'].includes(L.device)?'Literature Data':'User Assumption';const R=[];
 if(L.kind==='batch'){const b=L.b;
  R.push(['Identitas batch',b.id,'Dicatat pengguna di Supply & Batch Tracking','User Assumption']);R.push(['Jenis dan jumlah',b.device+' × '+b.qty,'Dicatat pengguna','User Assumption']);R.push(['Massa tercatat',fmt(b.mass,1)+' kg','Dicatat pengguna (bukan hasil timbang terverifikasi)','User Assumption']);
  R.push(['Massa nominal model',fmt(batchPcb(b).nominal,1)+' kg','Massa per unit model ('+RD.mass_kg[b.device]+' kg)',lit]);
  R.push(['Fraksi PCB',fmt(RD.comp[b.device].pcb*100,1)+'% massa','Komposisi model riset',lit]);
  R.push(['Kadar Au PCB',fmt(L.grade,0)+' ppm','Kadar '+L.gradeKind+(L.gradeKind==='terukur'?' (dimasukkan pengguna di Quality Control)':' (titik tengah rentang model)'),L.gradeKind==='terukur'?'Measured Data':'User Assumption']);
  R.push(['Retensi massa','98%','Asumsi model: susut penanganan 2%','User Assumption'])}
 else{R.push(['Massa PCB',fmt(L.mass,0)+' kg','Hasil simulasi sintetik (rerata 30 replikasi)','Research Simulation']);R.push(['Kadar Au PCB',fmt(L.grade,0)+' ppm','Hasil simulasi sintetik','Research Simulation'])}
 R.push(['Kontaminasi','Not Available','Tidak ada data kontaminan pada dokumen riset','Not Available']);
 R.push(['Status mutu',L.status,'Aturan QC: PASS hanya bila spesifikasi terverifikasi dipenuhi','User Assumption']);return R}
function ppHtml(S,L,data,url,hist,prov){const m=qrModel(url);const esc=x=>String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Material Passport '+esc(L.id)+'</title><style>body{font-family:Poppins,Arial,sans-serif;color:#20352D;max-width:820px;margin:24px auto;padding:0 16px;font-size:13px}h1{color:#124734;margin:0}h2{font-size:14px;margin:18px 0 6px;color:#124734}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #16876B;padding-bottom:10px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #DDE7E1;padding:6px 8px;text-align:left;font-size:12px}th{background:#F3F7F5}.st{display:inline-block;border:3px double #124734;color:#124734;padding:4px 14px;font-weight:700;letter-spacing:.1em;transform:rotate(-4deg)}.mrz{font-family:monospace;background:#F3F7F5;padding:8px;font-size:12px}.ft{font-size:11px;color:#64748B;margin-top:16px}</style></head><body><div class="hd"><div><h1>DIGITAL MATERIAL PASSPORT</h1><div>MetaFlow, prototipe riset. '+esc(L.id)+'</div></div><div>'+(m?qrSvgStr(m,150):'')+'</div></div><p><span class="st">'+esc(L.status)+'</span></p><h2>Identitas dan data material</h2><table>'+prov.map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td><td>'+esc(r[3])+'</td></tr>').join('')+'</table><h2>Riwayat lot</h2><table><tr><th>Waktu</th><th>Peristiwa</th><th>Rincian</th><th>Sumber</th></tr>'+hist.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td><td>'+esc(r[4])+'</td></tr>').join('')+'</table><h2>Metode inspeksi</h2><p>'+esc(L.method||'Belum ada metode inspeksi mutu tercatat')+'. Identifikasi material berbasis aturan model menurut jenis perangkat; tidak memakai AI vision atau XRF otomatis.</p><h2>Tautan QR</h2><p style="word-break:break-all;font-size:11px">'+esc(url)+'</p><div class="ft">Dokumen internal prototipe. Bukan sertifikat, tidak diaudit pihak ketiga, tidak mengklaim kepatuhan regulasi. Checksum pada tautan mendeteksi salah ketik, bukan tanda tangan digital. Dibuat '+esc(data.d)+'.</div></body></html>'}
function PassportDoc({L,url,hist,prov,readOnly,chk}){const mrz1=('MFPP<<'+L.id.toUpperCase().replace(/[^A-Z0-9]/g,'<')+'<<'+(L.status||'')).padEnd(44,'<').slice(0,44),mrz2=((L.batch||'').toUpperCase().replace(/[^A-Z0-9]/g,'<')+'<<'+Math.round(L.mass||0)+'KG<<'+Math.round(L.grade||0)+'PPM<<'+(L.sc||'')).padEnd(44,'<').slice(0,44);
 return div({className:'passport v2',id:'pp-doc'},
  div({className:'pp-h'},div({className:'pp-brand'},div({className:'pp-seal'},h(Ic,{n:'recycle',s:26,c:'#fff'})),div(div({className:'pp-t'},'DIGITAL MATERIAL PASSPORT'),div({className:'pp-s'},'MetaFlow · prototipe riset · bukan sertifikat resmi'))),
   div({className:cx('pp-stamp','st-'+(STC[L.status]||'off'))},div({className:'pp-stl'},'STATUS KUALITAS'),div({className:'pp-stv'},L.status))),
  div({className:'pp-top'},
   div({className:'pp-main'},div({className:'pp-no'},'No. Paspor'),div({className:'pp-id'},L.id),
    div({className:'pp-g'},[['Batch / lot',L.batch],['Asal',L.origin],['Kategori material',L.cat],['Massa bersih',fmt(L.mass,1)+' kg'],['Kadar Au',fmt(L.grade,0)+' ppm ('+L.gradeKind+')'],['Au perkiraan',L.au!=null?fmt(L.au,1)+' g':'n/a'],['Metode inspeksi',L.method||'belum ada'],['Tanggal terbit',L.issued||'-']].map(([k,x],i)=>div({key:i,className:'pp-c'},div({className:'k'},k),div({className:'v'},x))))),
   div({className:'pp-qr'},h(QR,{text:url,size:176}),div({className:'sm muted'},'Pindai untuk membuka paspor ini. Data dikodekan di dalam tautan.'),chk!=null?div({className:cx('tag',chk?'t-ok':'t-crit')},chk?'Checksum cocok':'Checksum TIDAK cocok'):null)),
  div({className:'pp-sec'},'Provenance data'),h(Table,{head:['Data','Nilai','Sumber','Status'],rows:prov.map(r=>[r[0],r[1],r[2],h(Badge,{t:DS_FOR(r[3])})])}),
  div({className:'pp-sec'},'Riwayat lot'),!readOnly?div({className:'tl-v'},hist.map((r,i)=>div({key:i,className:cx('tli',r[3]&&'on')},h('i'),div(div({},b_(r[1]),span({className:'sm muted'},'  ·  '+r[0])),div({className:'sm'},r[2]),div({className:'sm muted'},'Sumber: '+r[4]))))):div({className:'sm muted'},'Riwayat lot tidak dibawa oleh QR (hanya ringkasan paspor). Buka aplikasi pemilik data untuk riwayat lengkap.'),
  div({className:'pp-sec'},'Metode inspeksi'),div({className:'sm'},(L.method?L.method+'. ':'Belum ada hasil inspeksi mutu tercatat. ')+'Identifikasi material berbasis aturan model menurut jenis perangkat; tidak memakai AI vision atau XRF otomatis.'),
  div({className:'mrz','aria-label':'Zona keterbacaan mesin format internal MetaFlow'},div(mrz1),div(mrz2)),
  div({className:'pp-foot'},'Dokumen internal prototipe. Tidak ada sertifikasi resmi, audit pihak ketiga, atau kepatuhan regulasi yang diklaim. Checksum pada tautan mendeteksi salah ketik, bukan tanda tangan digital; data paspor berasal dari catatan pengguna dan model.'))}
function Passport(){const[S,D]=useS();const lots=useMemo(()=>ppLots(S),[S.mode,S.batches,S.inspections,S.sc,S.decisions]);const ab=activeBatch(S);
 const[pid,setPid]=useState(null);const L0=(pid&&lots.find(x=>x.id===pid))||(ab&&lots.find(x=>x.batch===ab.id))||lots[0];
 useEffect(()=>{if(ab)setPid(null)},[S.ab]);
 const pv=S.ppView;
 if(pv){const d=pv.data;const L={id:d.id,batch:d.b,origin:'Dibaca dari QR',cat:d.dev?'Printed Circuit Board ('+d.dev+')':'Printed Circuit Board',mass:d.m,grade:d.g,gradeKind:{t:'terukur',p:'prediksi rule-based',s:'simulasi'}[d.gk]||'simulasi',au:null,status:d.st,method:d.mt||null,sc:d.sc,issued:d.d};
  const prov=[['Identitas',d.id,'Dibaca dari tautan QR','User Assumption'],['Massa',fmt(d.m,1)+' kg','Ringkasan dalam QR','User Assumption'],['Kadar Au',fmt(d.g,0)+' ppm','Ringkasan dalam QR ('+L.gradeKind+')',d.gk==='t'?'Measured Data':d.gk==='s'?'Research Simulation':'User Assumption'],['Kontaminasi','Not Available','Tidak tersedia','Not Available']];
  return div({className:'page'},h(PH,{title:'Material Passport (dibaca dari QR)',sub:'Tampilan hanya-baca dari data yang dikodekan di tautan. Data tidak diverifikasi terhadap sumber aslinya.'},btn({className:'btn',onClick:()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}D({t:'set',v:{ppView:null}})}},'Tutup tampilan QR')),
   pv.ok?h(Note,{kind:'ok',title:'Checksum cocok:'},'isi tautan tidak berubah sejak dibuat. Ini bukan tanda tangan digital.'):h(Note,{kind:'crit',title:'Checksum tidak cocok:'},'isi tautan mungkin rusak atau diubah. Jangan dipercaya.'),
   h(PassportDoc,{L,url:location.href,hist:[],prov,readOnly:true,chk:pv.ok}))}
 if(!L0)return div({className:'page'},h(ModeBanner),h(PH,{title:'Material Passport',sub:'Paspor material digital per batch'}),h(BatchBar),Empty({title:'Belum ada batch untuk dibuatkan paspor',children:'Catat atau muat batch demo (di bar batch di atas); pada mode Research Results lot riset juga tersedia.'}));
 const L=Object.assign({},L0,{issued:new Date().toISOString().slice(0,10)});const data=ppPayload(S,L);const url=ppUrl(S,data);const hist=ppHistory(S,L),prov=ppProv(S,L);const full={passport:L.id,generated:L.issued,mode:S.mode,summary:data,provenance:prov.map(r=>({data:r[0],value:r[1],source:r[2],status:r[3]})),history:hist.map(r=>({time:r[0],event:r[1],detail:r[2],ok:r[3],source:r[4]})),qrUrl:url,disclaimer:'Dokumen internal prototipe; tidak ada sertifikasi resmi.'};
 const copy=()=>{(async()=>{try{await navigator.clipboard.writeText(url);D({t:'set',v:{toast:'Tautan QR disalin.'}})}catch(e){D({t:'set',v:{modal:{name:'tautan-qr.txt',data:url}}})}})()};
 const qm=qrModel(url);
 return div({className:'page'},h(ModeBanner),h(PH,{title:'Material Passport',sub:'Paspor material digital seperti dokumen identitas industri. Bukan sertifikat resmi dan tidak mengklaim kepatuhan regulasi.'},h('select',{value:L0.id,onChange:e=>setPid(e.target.value),'aria-label':'Pilih paspor'},lots.map(l=>h('option',{key:l.id,value:l.id},l.label)))),
  h(BatchBar),
  div({className:'pp-wrap'},h(PassportDoc,{L,url,hist,prov}),
   div({className:'pp-side'},h(Card,{title:'Ekspor dan QR'},
    div({className:'col-btn'},btn({className:'btn pri',onClick:()=>{try{window.print()}catch(e){D({t:'set',v:{toast:'Cetak tidak tersedia di tampilan ini. Unduh laporan HTML lalu cetak dari berkas.'}})}}},'Print Passport'),
     btn({className:'btn',onClick:()=>exportFile(S,D,L.id+'_laporan.html',ppHtml(S,L,data,url,hist,prov),'text/html')},'Ekspor laporan (HTML)'),
     btn({className:'btn',onClick:()=>exportFile(S,D,L.id+'.json',JSON.stringify(full,null,2),'application/json')},'Ekspor data (JSON)'),
     btn({className:'btn',onClick:()=>exportFile(S,D,L.id+'.csv',csvOf([['Data','Nilai','Sumber','Status'],...prov,[],['Waktu','Peristiwa','Rincian','Sumber'],...hist.map(r=>[r[0],r[1],r[2],r[4]])]),'text/csv')},'Ekspor tabel (CSV)'),
     btn({className:'btn',disabled:!qm,onClick:()=>exportFile(S,D,L.id+'_qr.svg',qrSvgStr(qm,400),'image/svg+xml')},'Unduh QR (SVG)'),btn({className:'btn',onClick:copy},'Salin tautan QR')),
    h(Field,{label:'URL dasar tautan QR (situs tempat aplikasi diterbitkan)',hint:'Ubah bila alamat penerbitan berbeda. QR memuat data paspor di fragmen tautan, tanpa server.'},h('input',{value:S.ppBase||PP_BASE,onChange:e=>D({t:'set',v:{ppBase:e.target.value}}),'aria-label':'URL dasar'})),
    div({className:'sm muted'},'Ukuran tautan '+url.length+' karakter; matriks QR '+(qm?qm.modules+'×'+qm.modules:'n/a')+'. Memindai membuka halaman ini dengan tampilan hanya-baca.')),
   h(Card,{title:'Cakupan data'},div({className:'sm'},'Riwayat lot dan provenance lengkap hanya ada di aplikasi (dan ekspor). QR membawa ringkasan: ID, massa, kadar, status, skenario, tanggal.')))))}
