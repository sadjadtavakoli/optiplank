import fs from 'node:fs';
export const E=1.5e-3,te=(a,b)=>Math.abs(a-b)<E;
export const bcost=s=>s.isOwned?0:s.type==='hardwood'?s.price*s.length*s.width*s.thickness/144:s.price;
// returns list of [code, detail] problems for one option; s = scenario, c = constraints actually intended
export function plan(r,pieces,stock,c){const P=[];const k=c.kerfWidth,m=c.cutMargin;
 if(r.trimmed)return P;
 const sum=r.boards.reduce((a,b)=>a+bcost(b.stock),0);if(Math.abs(sum-r.totalCost)>.011)P.push(['total',`total ${r.totalCost}, boards add to ${sum.toFixed(4)}`]);
 const pq=r.purchases.reduce((a,p)=>a+p.quantity,0);if(pq!==r.boards.length)P.push(['purchases',`${pq} bought, ${r.boards.length} cut`]);
 const ps=r.purchases.reduce((a,p)=>a+p.quantity*bcost(p.stock),0);if(Math.abs(ps-r.totalCost)>.011)P.push(['purchase-sum',`shopping list adds to ${ps.toFixed(2)}, total ${r.totalCost}`]);
 const need=pieces.reduce((a,p)=>a+p.quantity,0);if(r.assignments.length+r.unassigned.length!==need)P.push(['count',`${r.assignments.length} made + ${r.unassigned.length} not made, ${need} asked`]);
 const use=new Map();for(const b of r.boards){const key=b.stock.id+(b.stock.isOwned?'o':'b');use.set(key,(use.get(key)||0)+1)}
 for(const s of stock){const o=use.get(s.id+'o')||0,b=use.get(s.id+'b')||0;if(o>(s.onHand||0))P.push(['owned-limit',`${o} owned ${s.name} used, ${s.onHand} owned`]);if(s.quantity!=null&&o+b>s.quantity)P.push(['stock-limit',`${o+b} of ${s.name} used, ${s.quantity} available`])}
 // layout geometry: every cut inside the board, and all cuts straight from edge to edge with one kerf between parts
 const sup=new Map();
 const separable=cuts=>{if(cuts.length<2)return true;for(const[at,size]of[['x','width'],['y','length']]){const s=[...cuts].sort((a,b)=>a[at]-b[at]);const parts=[];let end=-Infinity;
   for(const it of s){if(it[at]>=end+k-E)parts.push([]);parts[parts.length-1].push(it);end=Math.max(end,it[at]+it[size])}
   if(parts.length>1)return parts.every(separable)}return false};
 for(const b of r.boards){const W=b.stock.width,L=b.stock.length;if(b.layout.length!==b.pieces.length)P.push(['layout-count',`${b.layout.length} drawn, ${b.pieces.length} cut`]);
  for(const {x,y,width:w,length:l} of b.layout){const key=w.toFixed(3)+'|'+l.toFixed(3)+(te(w,W)?'W':'')+(te(l,L)?'L':'');if(!sup.has(key))sup.set(key,{w,l,fullW:te(w,W),fullL:te(l,L),n:0,used:0});sup.get(key).n++;if(x<-E||y<-E||x+w>W+E||y+l>L+E)P.push(['layout-overflow',`cuts do not fit on ${b.stock.name}`])}
  if(!separable(b.layout))P.push(['layout-overlap',`cuts on ${b.stock.name} overlap or are not edge to edge`])}
 // Match every made piece to a drawn cut. A size is right with the cut margin, or without it where it spans the whole board.
 // Glue strips pick first (one size only), then sizes with the margin, and cuts that span the board last, since only they can serve a part of board size.
 const cuts=[...sup.values()].sort((a,b)=>a.fullW+a.fullL-b.fullW-b.fullL);
 const eat=(w,l,exactOk)=>{const fit=x=>(te(x.w,w+(exactOk?m:0))||(exactOk&&x.fullW&&te(x.w,w)))&&(te(x.l,l+m)||(exactOk&&x.fullL&&te(x.l,l)));const spare=x=>fit(x)&&x.used<x.n;
  const c=cuts.find(x=>spare(x)&&!(te(x.w,w)||te(x.l,l)))||cuts.find(spare);if(c)c.used++;else P.push(['short-supply',`no cut drawn for a ${w} x ${l} part`])};
 for(const a of[...r.assignments].sort((x,y)=>!!y.glueUp-!!x.glueUp)){const p=a.neededPiece;if(a.rotated&&p.grainSensitive)P.push(['grain',`${p.name} turned`]);
  if(a.glueUp){const g=a.glueUp;if(!p.canGlueWidth)P.push(['glue-forbidden',p.name]);if(g.stripWidths.length-1>c.maxGlueJoints)P.push(['joints',`${g.stripWidths.length-1} joints`]);if(g.stripWidths.some(w=>w<c.minGlueStripWidth-E))P.push(['min-strip','']);if(g.stripWidths.reduce((x,y)=>x+y,0)<p.width+m-E)P.push(['glue-narrow',`${p.name} strips total ${g.stripWidths.reduce((x,y)=>x+y,0)}`]);
   for(const w of g.stripWidths)eat(w,p.length,false)}
  else a.rotated?eat(p.length,p.width,true):eat(p.width,p.length,true)}
 const extra=cuts.reduce((a,x)=>a+x.n-x.used,0);if(extra)P.push(['extra-drawn',`${extra} cuts drawn that nobody asked for`]);
 return P}
export function judge(s,rec,exp){ // exp {outcome,cost,boards}
 const c={kerfWidth:.125,minGlueStripWidth:2,maxGlueJoints:4,cutMargin:.5};for(const k in s.constraints)if(typeof s.constraints[k]==='number')c[k]=s.constraints[k];
 const F=[];
 if(exp.outcome==='rejected'){ // refused = message and no plan
  if(rec.froze)F.push(['froze','']);else if(!rec.out&&(rec.dialogs.length))F.push(['REFUSED',rec.dialogs.join(' / ')]);else if(!rec.out&&rec.disabled)F.push(['IGNORED','row not added, calculate disabled']);else if(!rec.out)F.push(['noresult',rec.fail||'']);else F.push(['accepted',`planned for $${rec.out[0]?.totalCost}`]);return F}
 if(rec.froze)return[['froze','no answer in 60 s']];
 if(!rec.out){F.push(['noresult',rec.dialogs.join(' / ')||rec.fail||(rec.disabled?'calculate disabled':'')]);return F}
 const r=rec.out[0];const un=r.unassignedCount??r.unassigned.length,mk=r.assignedCount??r.assignments.length;const oc=un===0?'all_made':mk===0?'none':'partial';
 if(oc!==exp.outcome)F.push(['outcome',`${oc}, expected ${exp.outcome}`]);
 else{if(exp.unmade!=null&&un!==exp.unmade)F.push(['unmade',`${un} not made, expected ${exp.unmade}`]);
  if(exp.cost!=null&&exp.outcome!=='none'){if(r.totalCost>exp.cost+.011)F.push(['dearer',`$${r.totalCost}, expected $${+exp.cost.toFixed(2)}`]);else if(r.totalCost<exp.cost-.011)F.push(['cheaper',`$${r.totalCost}, expected $${+exp.cost.toFixed(2)}`]);else if(exp.boards!=null&&r.boards.length!==exp.boards)F.push(['boards',`${r.boards.length} boards, expected ${exp.boards}`])}}
 const pieces=s.pieces.map(p=>({...p,quantity:p.quantity??1}));
 rec.out.forEach((o,i)=>{for(const[a,b]of plan(o,pieces,rec.input.stock,c))F.push(['plan:'+a,`option ${i+1}: ${b}`])});
 const keys=new Set(rec.out.map(o=>o.totalCost+'|'+o.boards.map(b=>b.stock.id+!!b.stock.isOwned).sort().join()));if(keys.size<rec.out.length)F.push(['dup-option','']);
 for(const o of rec.out){if(o.strategyName==='Fewer boards'&&o.boards.length>rec.out[0].boards.length)F.push(['fewer-more',`"Fewer boards" uses ${o.boards.length}, cheapest uses ${rec.out[0].boards.length}`]);if(o.strategyName==='No glue-ups'&&o.assignments?.some(a=>a.glueUp))F.push(['noglue-glued',''])}
 return F}
