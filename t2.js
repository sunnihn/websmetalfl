const fs=require('fs');
const src=fs.readFileSync('data.js','utf8')+'\n'+fs.readFileSync('engine.js','utf8');const {RD,SC,Sim,runReps,aggregate,RES}=new Function(src+';return {RD,SC,Sim,runReps,aggregate,RES}')();
const N=+process.argv[2]||30;
for(const sc of SC){const t=Date.now();const rs=runReps(sc,N,{});const a=aggregate(rs);
 const R=RD.summ[sc],M=RD.mass[sc];
 const cmp=(k,r)=>{const bm=a[k].m,bsd=a[k].sd,rm=r[0],rsd=r[1];const z=(bm-rm)/Math.sqrt(bsd*bsd/N+rsd*rsd/30);return `${k}: browser ${bm.toFixed(3)} riset ${rm.toFixed(3)} d=${((bm-rm)/rm*100).toFixed(2)}% z=${z.toFixed(2)}`};
 console.log(sc,(Date.now()-t)+'ms');
 for(const k of ['flow_mean','backlog','util_tab','thr_kgh'])console.log('  '+cmp(k,R[k]));
 if(R.enrich)console.log('  '+cmp('enrich',R.enrich));
 const idn=Math.max(...rs.map(r=>Math.abs(r.n_arr+r.n_wip0-r.n_done-r.n_wip1)));const idk=Math.max(...rs.map(r=>Math.abs(r.kg_arr+r.kg_wip0-r.in_kg-r.kg_wip1)));
 console.log('  identitas browser n:',idn,'kg:',idk.toExponential(2),' arr browser',a.n_arr.m.toFixed(0),'riset',M.n_arr.toFixed(0),' wip0',a.n_wip0.m.toFixed(1),M.n_wip0.toFixed(1));}
