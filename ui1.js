/* ===== MetaFlow UI core: state, komponen, grafik ===== */
const {createElement:h,useState,useEffect,useMemo,useReducer,useRef,useContext,createContext,Fragment,useCallback}=React;
const C={forest:'#124734',em:'#16876B',sage:'#A8C5B5',mint:'#EAF5EF',char:'#20352D',bg:'#F4F7F5',warn:'#EAB308',crit:'#DC2626',info:'#0284C7',off:'#94A3B8',amber:'#D97706'};
const el=(t)=>(p,...c)=>{if(p&&(p.nodeType||typeof p!=='object'||Array.isArray(p)||p.$$typeof))return h(t,null,p,...c);return h(t,p,...c)};
const div=el('div'),span=el('span'),p_=el('p'),btn=el('button'),b_=el('b'),tr=el('tr'),td=el('td'),th=el('th'),ul=el('ul'),li=el('li');
const cx=(...a)=>a.filter(Boolean).join(' ');
/* ikon (gaya Lucide, path SVG sederhana) */
const IC={grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',truck:'M1 3h15v13H1zM16 8h4l3 3v5h-7zM5.5 21a2 2 0 100-4 2 2 0 000 4zM18.5 21a2 2 0 100-4 2 2 0 000 4z',scan:'M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10',trend:'M3 17l6-6 4 4 8-8M14 7h7v7',route:'M6 19a3 3 0 100-6 3 3 0 000 6zM18 11a3 3 0 100-6 3 3 0 000 6zM9 16h5a4 4 0 004-4',factory:'M2 20V8l6 4V8l6 4V4h4v16zM6 16h2M11 16h2M16 16h2',cube:'M12 2l9 5v10l-9 5-9-5V7zM12 22V12M3 7l9 5 9-5',play:'M6 4l14 8-14 8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',recycle:'M7 19H4l3-5M17 5h3l-3 5M12 3l3 5h-6zM5 14l-2 4h6M19 10l2-4h-6',check:'M5 13l4 4L19 7',coin:'M12 3a9 9 0 100 18 9 9 0 000-18zM9 10h4a2 2 0 010 4h-4M12 7v10',leaf:'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8',id:'M3 5h18v14H3zM7 10h4M7 14h8',file:'M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h6',cog:'M12 8a4 4 0 100 8 4 4 0 000-8zM3 12h3M18 12h3M12 3v3M12 18v3',db:'M4 6c0-2 16-2 16 0v12c0 2-16 2-16 0zM4 12c0 2 16 2 16 0',bell:'M6 9a6 6 0 0112 0c0 6 3 8 3 8H3s3-2 3-8zM10 21h4',down:'M12 3v12m-5-5l5 5 5-5M4 21h16',screen:'M3 4h18v12H3zM8 20h8M12 16v4',menu:'M4 6h16M4 12h16M4 18h16',x:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',alert:'M12 3l10 18H2zM12 10v5M12 18v.5',info:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.5',lock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',reset:'M4 12a8 8 0 108-8M4 4v5h5',cal:'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',search:'M10 17a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',up:'M12 21V9m-5 5l5-5 5 5M4 3h16',flask:'M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3',tower:'M12 3a2 2 0 100 4 2 2 0 000-4zM9 7l-4 14M15 7l4 14M7 15h10M8 11h8',users:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20v-1a5 5 0 0110 0v1M16 11a3 3 0 100-6M21 20v-1a5 5 0 00-4-5'};
const Ic=({n,s=16,c})=>h('svg',{width:s,height:s,viewBox:'0 0 24 24',fill:'none',stroke:c||'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:IC[n]||IC.info}));
/* status data -> kelas */
const DS={'Research Simulation':['#E0F2EC',C.forest],'Literature Data':['#E3F1FB','#075985'],'Calculated Result':['#EEF2FF','#3730A3'],'User Assumption':['#FEF3C7','#92400E'],'Illustrative Demo':['#FCE7F3','#9D174D'],'Not Available':['#F1F5F9','#475569'],'Measured Data':['#DCFCE7','#166534']};
const Badge=({t,title})=>{const[bg,fg]=DS[t]||['#F1F5F9','#475569'];return span({className:'badge',style:{background:bg,color:fg},title:title||t},t)};
const Tip=({t,children})=>span({className:'tip','data-tip':t,tabIndex:0,role:'note','aria-label':t,title:t},children,h(Ic,{n:'info',s:12}));
/* ===== state bersama ===== */
const Ctx=createContext(null);const useS=()=>useContext(Ctx);
const EXPO0=()=>({tables:22,tmult:1,lamMult:1,pmis:RD.p_mis,auMult:1,nInsp:RD.n_insp,nQs:RD.n_qs,horizon:RD.horizon,warm:RD.warm,reps:5,seed:1});
const INIT={page:'overview',collapsed:false,sc:'S0',mode:'research',present:false,notif:false,
 expo:EXPO0(),expoRes:{},batches:[],inspections:[],decisions:[],prices:{},costs:{},env:{ef:'',efSrc:'',efYear:'',efUnit:'kgCO2e/kWh',kwTable:'',kwInsp:'',kwQs:''},fin:{capex:'',life:'',rate:'',cash:''},sel:{batch:null,station:null},ab:null,valid:null,ppView:null,ppBase:'',navOpen:false,toast:null,units:{mass:'kg',time:'jam'},calc:{n:'10',m:'1.2',x:'0.2',out:'2',inp:'12'}};
const LS='metaflow.explore.v1';
function loadLS(){try{const s=localStorage.getItem(LS);if(!s)return INIT;const o=JSON.parse(s);return Object.assign({},INIT,o,{present:false,notif:false,toast:null,sel:{batch:null,station:null},mode:'research',expoRes:{},valid:null,ppView:null,navOpen:false})}catch(e){return INIT}}
function reducer(s,a){switch(a.t){
 case 'set':return Object.assign({},s,a.v);
 case 'expo':return Object.assign({},s,{expo:Object.assign({},s.expo,a.v),expoRes:{}});
 case 'res':return Object.assign({},s,{expoRes:Object.assign({},s.expoRes,a.v)});
 case 'nested':return Object.assign({},s,{[a.k]:Object.assign({},s[a.k],a.v)});
 case 'addBatch':return Object.assign({},s,{batches:[...s.batches,a.b]});
 case 'editBatch':return Object.assign({},s,{batches:s.batches.map(b=>b.id===a.b.id?a.b:b)});
 case 'delBatch':return Object.assign({},s,{batches:s.batches.filter(b=>b.id!==a.id),inspections:s.inspections.filter(i=>i.batch!==a.id)});
 case 'setBatches':return Object.assign({},s,{batches:a.b});
 case 'inspect':return Object.assign({},s,{inspections:[...s.inspections.filter(i=>i.batch!==a.i.batch),a.i]});
 case 'decide':return Object.assign({},s,{decisions:[a.d,...s.decisions]});
 case 'resetExplore':return Object.assign({},INIT,{page:s.page,sc:s.sc,collapsed:s.collapsed,mode:'research',expo:EXPO0()});
 default:return s}}
const NAV=[
 ['Command Center',[['overview','Overview','grid'],['supply','Supply & Batch Tracking','truck']]],
 ['Material Intelligence',[['ident','Material Identification','scan'],['quality','Quality Prediction','trend'],['decision','Decision Engine','route']]],
 ['Facility Engineering',[['tower','Integrated Control Tower','tower'],['ops','Facility Operations','factory'],['facility','Digital Facility','cube'],['sim','Simulation & Optimization','play']]],
 ['Recovery Intelligence',[['recovery','Material Recovery','recycle'],['qc','Quality Control','check']]],
 ['Business & Sustainability',[['econ','Economic Analysis','coin'],['envi','Environmental Analysis','leaf']]],
 ['Traceability',[['passport','Material Passport','id'],['reports','Research Reports','file']]],
 ['System',[['settings','Settings','cog'],['sources','Data Sources & Methodology','db']]]];
const PAGE_NAME=Object.fromEntries(NAV.flatMap(g=>g[1].map(x=>[x[0],x[1]])));
/* data aktif: mode riset -> dataset immutable; mode eksplorasi -> hasil browser */
function viewOf(S,sc){
 if(S.mode==='research'){const r=RES(sc);return Object.assign({src:'research',n:RD.R},r)}
 const a=S.expoRes[sc];if(!a)return null;
 const m=k=>a[k]?a[k].m:null;
 return{src:'explore',n:a.n,thr_kgh:m('thr_kgh'),thr_uh:m('thr_uh'),flow:m('flow_mean'),p95:m('flow_p95'),backlog:m('backlog'),backlogKg:m('backlog_kg'),utilTab:m('util_tab'),utilQs:m('util_qs'),utilInsp:m('util_insp'),
  grade:m('grade_mix_ppm'),hi:m('grade_hi_ppm'),lo:m('grade_lo_ppm'),enrich:m('enrich'),win:S.expo.horizon-Math.min(S.expo.warm,S.expo.horizon/2),tables:S.expo.tables??RD.scen[sc].tables,
  mass:{in_kg:m('in_kg'),loss_kg:m('loss_kg'),pcb_kg:m('pcb_kg'),au_g:m('au_g'),cu_pcb_g:m('cu_pcb_g'),cu_nf_g:m('cu_nf_g'),au_hi:m('au_hi')||0,au_lo:m('au_lo')||0,pcb_hi:m('pcb_hi')||0,pcb_lo:m('pcb_lo')||0,streams:a.streams,bal_err_max:a.bal_err?a.bal_err.m:0,n_arr:m('n_arr'),kg_arr:m('kg_arr'),au_arr:m('au_arr'),cu_arr:m('cu_arr'),n_wip0:m('n_wip0'),kg_wip0:m('kg_wip0'),au_wip0:m('au_wip0'),cu_wip0:m('cu_wip0'),n_wip1:m('n_wip1'),kg_wip1:m('kg_wip1'),au_wip1:m('au_wip1'),cu_wip1:m('cu_wip1'),n_done:m('n_done')}}}
const mval=x=>x&&typeof x==='object'?x.m:x;
const tablesFor=(S,sc)=>S.mode==='explore'&&sc!=='S1'?S.expo.tables:RD.scen[sc].tables;
function runExplore(S,dispatch,scs,done){
 const todo=scs.slice();const out={};
 const step=()=>{const sc=todo.shift();if(!sc){dispatch({t:'res',v:out});dispatch({t:'set',v:{toast:'Simulasi eksplorasi selesai ('+scs.join(', ')+', '+S.expo.reps+' replikasi). Bukan hasil penelitian.'}});done&&done();return}
  const o=Object.assign({},S.expo,{tables:sc==='S1'?S.expo.tables+7:S.expo.tables});
  const rs=runReps(sc,S.expo.reps,{tables:o.tables,tmult:o.tmult,lamMult:o.lamMult,pmis:o.pmis,auMult:o.auMult,nInsp:o.nInsp,nQs:o.nQs,horizon:o.horizon,warm:o.warm},S.expo.seed);
  out[sc]=aggregate(rs);out[sc].reps=rs.map(r=>({ut:r.util_tab}));setTimeout(step,10)};
 setTimeout(step,10)}
/* ===== ekspor ===== */
const csvOf=rows=>rows.map(r=>r.map(c=>{const s=c==null?'':String(c);return /[",\n;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(',')).join('\n');
const exportFile=(S,dispatch,name,data,mime)=>{(async()=>{try{const d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:name,data:new Blob([data],{type:mime||'text/plain'})});dispatch({t:'set',v:{toast:'Berkas '+name+' disimpan.'}})}catch(e){dispatch({t:'set',v:{modal:{name,data}}})}})()};
/* ===== grafik SVG ===== */
const nice=(mx)=>{if(!(mx>0))return 1;const e=Math.pow(10,Math.floor(Math.log10(mx))),f=mx/e;return(f<=1?1:f<=2?2:f<=5?5:10)*e};
function Bars({groups,series,unit,w=520,ht=220,ci,fmtv,colors,hlIdx}){ /* groups:[label], series:[{name,vals:[],lo:[],hi:[]}] */
 const pad={l:48,r:10,t:12,b:34},iw=w-pad.l-pad.r,ih=ht-pad.t-pad.b;
 const all=series.flatMap(s=>s.vals.map((v,i)=>Math.max(v??0,s.hi?.[i]??0)));const mx=nice(Math.max(...all,1e-9));
 const gw=iw/groups.length,bw=Math.min(34,gw/series.length*.72);const cols=colors||[C.em,C.forest,C.sage,C.info];
 const f=fmtv||(v=>fmt(v,v<10?2:0));const[hv,setHv]=useState(null);
 return div({className:'chart'},h('svg',{viewBox:`0 0 ${w} ${ht}`,width:'100%',role:'img','aria-label':'grafik batang'},
  [0,.25,.5,.75,1].map(k=>h('g',{key:k},h('line',{x1:pad.l,x2:w-pad.r,y1:pad.t+ih*(1-k),y2:pad.t+ih*(1-k),stroke:'#E2E8E4'}),h('text',{x:pad.l-6,y:pad.t+ih*(1-k)+3,textAnchor:'end',fontSize:9,fill:'#64748B'},f(mx*k)))),
  groups.map((g,gi)=>h('g',{key:g},series.map((s,si)=>{const v=s.vals[gi];if(v==null||Number.isNaN(v))return h('text',{key:si,x:pad.l+gi*gw+gw/2,y:pad.t+ih-4,textAnchor:'middle',fontSize:9,fill:C.off},'n/a');
    const bh=Math.max(0,v/mx*ih),x=pad.l+gi*gw+gw/2-(series.length*bw)/2+si*bw,y=pad.t+ih-bh;
    return h('g',{key:si,onMouseEnter:()=>setHv(`${g} · ${s.name}: ${f(v)} ${unit||''}${s.lo&&s.lo[gi]!=null?' (CI95 '+f(s.lo[gi])+' – '+f(s.hi[gi])+')':''}`),onMouseLeave:()=>setHv(null)},
     h('rect',{x,y,width:bw-2,height:bh,rx:3,fill:hlIdx===gi?C.forest:cols[si%cols.length],opacity:hlIdx!=null&&hlIdx!==gi?.55:1}),
     s.lo&&s.lo[gi]!=null?h('g',{stroke:C.char,strokeWidth:1},h('line',{x1:x+bw/2-1,x2:x+bw/2-1,y1:pad.t+ih-s.lo[gi]/mx*ih,y2:pad.t+ih-s.hi[gi]/mx*ih}),h('line',{x1:x+bw/2-4,x2:x+bw/2+2,y1:pad.t+ih-s.hi[gi]/mx*ih,y2:pad.t+ih-s.hi[gi]/mx*ih}),h('line',{x1:x+bw/2-4,x2:x+bw/2+2,y1:pad.t+ih-s.lo[gi]/mx*ih,y2:pad.t+ih-s.lo[gi]/mx*ih})):null,
     h('text',{x:x+bw/2-1,y:y-(s.hi&&s.hi[gi]!=null?(s.hi[gi]-v)/mx*ih+3:3),textAnchor:'middle',fontSize:8.5,fill:C.char},f(v)))}),
    h('text',{x:pad.l+gi*gw+gw/2,y:ht-18,textAnchor:'middle',fontSize:10,fill:C.char,fontWeight:600},g))),
  unit?h('text',{x:pad.l,y:ht-4,fontSize:9,fill:'#64748B'},'Satuan: '+unit):null),
  series.length>1?div({className:'legend'},series.map((s,i)=>span({key:i},h('i',{style:{background:cols[i%cols.length]}}),s.name))):null,
  div({className:'hover'},hv||'Arahkan kursor ke batang untuk nilai dan CI95 (jika tersedia).'))}
function Spark({vals,w=96,ht=28,color}){if(!vals||vals.length<2)return null;const mn=Math.min(...vals),mx=Math.max(...vals),r=mx-mn||1;
 const pts=vals.map((v,i)=>`${(i/(vals.length-1)*(w-4)+2).toFixed(1)},${(ht-4-(v-mn)/r*(ht-8)).toFixed(1)}`).join(' ');
 return h('svg',{width:w,height:ht,viewBox:`0 0 ${w} ${ht}`},h('polyline',{points:pts,fill:'none',stroke:color||C.em,strokeWidth:1.8,strokeLinejoin:'round'}),h('circle',{cx:pts.split(' ').pop().split(',')[0],cy:pts.split(' ').pop().split(',')[1],r:2.4,fill:color||C.em}))}
/* gauge melingkar bersegmen (mengacu referensi dashboard) */
function Gauge({value,max=1,size=84,color,label,seg=36}){const ok=value!=null&&max>0;const f=ok?Math.max(0,Math.min(1,value/max)):0,r=size/2-4,cx=size/2;
 return h('svg',{width:size,height:size,viewBox:`0 0 ${size} ${size}`,role:'img','aria-label':ok?`${Math.round(f*100)} persen`:'tidak tersedia'},
  Array.from({length:seg},(_,i)=>{const a=i/seg*2*Math.PI-Math.PI/2,x1=cx+Math.cos(a)*(r-6),y1=cx+Math.sin(a)*(r-6),x2=cx+Math.cos(a)*r,y2=cx+Math.sin(a)*r;
   return h('line',{key:i,x1,y1,x2,y2,stroke:ok&&i/seg<f?(color||C.em):'#DDE5E0',strokeWidth:2.6,strokeLinecap:'round'})}),
  h('text',{x:cx,y:cx+4,textAnchor:'middle',fontSize:size>70?13:11,fontWeight:700,fill:ok?C.char:C.off},ok?Math.round(f*100)+'%':'n/a'),label?h('text',{x:cx,y:cx+16,textAnchor:'middle',fontSize:8,fill:'#64748B'},label):null)}
function SegBar({value,max=1,n=28,color,h:ht=16}){const f=max>0&&value!=null?Math.max(0,Math.min(1,value/max)):0;
 return div({className:'seg',style:{height:ht}},Array.from({length:n},(_,i)=>span({key:i,style:{background:value!=null&&i/n<f?(color||C.em):'#E3EAE6'}})))}
function Stack({parts,unit,total}){const tot=total||parts.reduce((a,x)=>a+x.v,0);const cols=[C.forest,C.em,C.sage,C.info,C.warn,C.amber,C.off,'#7C3AED'];
 return div(div({className:'stack'},parts.map((x,i)=>div({key:i,className:'stk',style:{width:(x.v/tot*100)+'%',background:cols[i%cols.length]},title:`${x.n}: ${fmt(x.v,1)} ${unit||''}`}))),
  div({className:'legend'},parts.map((x,i)=>span({key:i},h('i',{style:{background:cols[i%cols.length]}}),x.n+' '+fmt(x.v/tot*100,1)+'%'))))}
/* Sankey interaktif */
function Sankey({cols,links,w=720,ht=320,unit,colorOf}){
 const[hv,setHv]=useState(null);const nodes={};cols.forEach((c,ci)=>c.forEach(n=>nodes[n.id]=Object.assign({col:ci,in:0,out:0},n)));
 links.forEach(l=>{nodes[l.s].out+=l.v;nodes[l.t].in+=l.v});Object.values(nodes).forEach(n=>n.val=Math.max(n.in,n.out));
 const pad=10,gap=8,cw=14,xs=cols.map((_,i)=>20+i*((w-40-cw)/(cols.length-1)));
 const colTot=cols.map(c=>c.reduce((a,n)=>a+nodes[n.id].val,0)),scale=Math.min(...cols.map((c,i)=>(ht-2*pad-gap*(c.length-1))/(colTot[i]||1)));
 cols.forEach((c,ci)=>{let y=pad+((ht-2*pad)-(colTot[ci]*scale+gap*(c.length-1)))/2;c.forEach(n=>{const o=nodes[n.id];o.x=xs[ci];o.y=y;o.h=Math.max(3,o.val*scale);y+=o.h+gap;o.so=0;o.to=0})});
 const paths=links.map((l,i)=>{const a=nodes[l.s],b=nodes[l.t],t=Math.max(1.5,l.v*scale),y1=a.y+a.so+t/2,y2=b.y+b.to+t/2;a.so+=t;b.to+=t;const x1=a.x+cw,x2=b.x,mx=(x1+x2)/2;
  return{d:`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`,t,l,i}});
 return div({className:'chart',style:{maxWidth:w*1.25}},h('svg',{viewBox:`0 0 ${w} ${ht}`,width:'100%',role:'img','aria-label':'diagram Sankey'},
  paths.map(p=>h('path',{key:p.i,d:p.d,fill:'none',stroke:p.l.c||(colorOf?colorOf(p.l):C.sage),strokeWidth:p.t,opacity:hv==null||hv===p.i?.55:.15,onMouseEnter:()=>setHv(p.i),onMouseLeave:()=>setHv(null)})),
  Object.values(nodes).map(n=>h('g',{key:n.id},h('rect',{x:n.x,y:n.y,width:cw,height:n.h,rx:2,fill:n.c||C.forest}),
   h('text',{x:n.col===cols.length-1?n.x-5:n.x+cw+5,y:n.y+n.h/2+3,textAnchor:n.col===cols.length-1?'end':'start',fontSize:10,fill:C.char},n.label+' '+fmt(n.val,n.val<10?2:0))))),
  div({className:'hover'},hv!=null?`${nodes[links[hv].s].label} → ${nodes[links[hv].t].label}: ${fmt(links[hv].v,2)} ${unit||''}`:'Arahkan kursor ke pita aliran. Lebar sebanding dengan massa.'))}
/* ===== komponen halaman ===== */
const Card=({title,sub,right,children,cls,pad})=>div({className:cx('card',cls)},(title||right)?div({className:'card-h'},div(div({className:'card-t'},title),sub?div({className:'card-s'},sub):null),right||null):null,div({className:pad===0?'':'card-b'},children));
const Note=({kind='info',children,title})=>div({className:cx('note','n-'+kind)},h(Ic,{n:kind==='crit'?'alert':kind==='warn'?'alert':'info',s:15}),div(title?b_(title+' '):null,children));
const Empty=({title,children,action})=>div({className:'empty'},h(Ic,{n:'db',s:26,c:C.off}),div({className:'empty-t'},title),div({className:'empty-c'},children),action||null);
const KPI=({title,value,unit,delta,deltaGood,spark,gauge,tip,src,status,hero,note,gmax})=>div({className:cx('kpi',hero&&'hero')},
 div({className:'kpi-top'},div({className:'kpi-ic'},h(Ic,{n:hero?'factory':'cube',s:15})),div({className:'kpi-t'},tip?h(Tip,{t:tip},title):title)),
 div({className:'kpi-main'},div(div({className:'kpi-v'},value==null?span({className:'na'},'n/a'):value,unit&&value!=null?span({className:'kpi-u'},unit):null),
   delta!=null?span({className:cx('chip',deltaGood===true?'ok':deltaGood===false?'bad':'')},delta):null,note?div({className:'kpi-n'},note):null),
  gauge?h(Gauge,gauge):spark?h(Spark,{vals:spark}):null),
 div({className:'kpi-f'},src?h(Badge,{t:src}):null,status?span({className:'kpi-st'},status):null));
const StatusDot=({s})=>span({className:'dot',style:{background:{ok:C.em,warn:C.warn,crit:C.crit,maint:C.info,off:C.off}[s]||C.off}});
const Field=({label,children,hint})=>div({className:'field'},h('label',null,label),children,hint?div({className:'hint'},hint):null);
const Num=({v,on,min,max,step,w})=>h('input',{type:'number',value:v,min,max,step:step||'any',style:w?{width:w}:null,onChange:e=>on(e.target.value===''?'':Number(e.target.value))});
const Seg=({opts,v,on})=>div({className:'seg-sw',role:'group'},opts.map(o=>btn({key:o[0],className:v===o[0]?'on':'','aria-pressed':v===o[0],onClick:()=>on(o[0])},o[2]?[span({key:'f',className:'sf'},o[1]),span({key:'s',className:'ss'},o[2])]:o[1])));
const Table=({head,rows,cls,empty})=>div({className:'tw'},h('table',{className:cls},h('thead',null,tr(head.map((x,i)=>th({key:i},x)))),h('tbody',null,rows.length?rows.map((r,i)=>tr({key:i},r.map((c,j)=>td({key:j},c)))):tr(td({colSpan:head.length,className:'muted'},empty||'Tidak ada data')))));
const PH=({title,sub,children})=>div({className:'ph'},div(h('h1',null,title),sub?div({className:'sub'},sub):null),div({className:'ph-r'},children));
const ModeBanner=()=>{const S=useS()[0];return S.mode==='research'?div({className:'banner b-res'},h(Ic,{n:'lock',s:14}),'Research Results: dataset penelitian immutable (simulasi sintetik, 30 replikasi, seed 1 sampai 30). Tidak dapat diubah dari halaman ini.'):div({className:'banner b-exp'},h(Ic,{n:'flask',s:14}),'Scenario Exploration: hasil dari mesin simulasi di browser dengan parameter yang Anda ubah. Bukan hasil penelitian dan tidak identik dengan simulasi riset (generator acak berbeda).')};
const NeedRun=({scs})=>{const[S,dispatch]=useS();return Empty({title:'Belum ada hasil eksplorasi',children:'Mode Scenario Exploration memakai mesin simulasi di browser. Jalankan dulu agar halaman ini terisi.',action:btn({className:'btn pri',onClick:()=>runExplore(S,dispatch,scs||SC)},'Jalankan simulasi eksplorasi ('+S.expo.reps+' replikasi)')})};
