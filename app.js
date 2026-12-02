/* Production control room: forecast (Step 1) -> plan (Step 2) -> evaluate (Step 3) -> improve (Step 4) -> warehouse (open question). */
{
const EX={name:'MFG 510 Series B',D:[459,457,505,503,470,486,520,555,558,646,637,552,490,483,477,546,483,520,543,557,595,651,663,544,525,466,517,515,543,488,562,596,600,708,681,582,535,495,522,544,561,553,575,601,634,698,695,581,570,519,547,573,551,550,607,647,644,764,715,605,568,554,588,587,585,580,607,676,676,728,792,618,551,592,582,621,588,587,612,634,692,778,787,686,571,595,594,617,594,582,648,667,734,786,821,662,609,614,632,637,637,625,705,729,763,845,800,688,597,636,642,659,669,645,697,758,779,825,847,661,673,625,659,719,719,665,735,777,838,868,863,741,663,659,688,668,675,626,735,803,791,928,908,733,675,663,675,704,710,711,778,774,860,896,900,761,692,676,717,716,715,711,802,810,910,947,844,761,745,696,719,726,777,755,814,843,920,988,915,808,731,710,763,765,698,786,843,849,893,994,935,817,739,722,743,766,810,799,849,871,900,1032,1043,788,789,698,774,809,769,750,861,915,932,1075,994,891,782,769,814,826,865,857,890,907,932,1032,1041,863,795,780,829,802,812,849,917,917,1026,1057,1055,836],NET:[890.0438842773438,906.7516479492188,997.3970947265625,1082.3603515625,1037.74560546875,904.289794921875],start:'2005-01',H:6};
const EX2={name:'Example data (made up)',D:[360, 317, 403, 416, 427, 435, 439, 424, 471, 525, 515, 421, 384, 357, 423, 422, 446, 440, 450, 458, 487, 527, 566, 473, 401, 381, 430, 471, 466, 472, 462, 503, 542, 568, 597, 497, 418, 412, 480, 448, 509, 507, 535, 516, 559, 596, 591, 500, 428, 431, 454, 520, 504, 498, 542, 533, 614, 630, 614, 530, 458, 485, 499, 514, 542, 547, 571, 591, 617, 645, 654, 557, 471, 507, 536, 554, 578, 605, 605, 593, 649, 712, 668, 573, 503, 476, 530, 591, 619, 623, 635, 633, 670, 730, 710, 603, 528, 524, 565, 606, 597, 656, 636, 656, 714, 745, 750, 649, 566, 554, 573, 643, 659, 694, 690, 702, 742, 761, 782, 641, 561, 593, 608, 664, 654, 679, 699, 730, 751, 804, 806, 700, 596, 579, 663, 649, 710, 702, 728, 744, 779, 826, 824, 692, 631, 594, 661, 682, 699, 719, 751, 772, 812, 886, 824, 714, 637, 659, 666, 708, 726, 765, 773, 785, 835, 879, 917, 754, 663, 655, 677, 741, 787, 777, 794, 809, 854, 920, 936, 767, 691, 683, 742, 760, 788, 795, 833, 846, 922, 974, 965, 820, 740, 693, 742, 765, 814, 826, 871, 863, 932, 977, 1006, 841, 735, 723, 784, 822, 837, 868, 877, 882, 955, 1036, 1018, 853, 739, 733, 789, 836, 879, 883, 893, 919, 981, 1063, 1047, 872, 779, 767, 812, 876, 872, 906, 941, 941, 1009, 1065, 1054, 918],NET:null,FC:{'Seasonal naive':[893.0, 919.0, 981.0, 1063.0, 1047.0, 872.0]},start:'2005-01',H:6};
const ICONS={"users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "mountain": "<path d=\"m8 3 4 8 5-5 5 15H2L8 3z\" />", "factory": "<path d=\"M12 16h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\" /> <path d=\"M8 16h.01\" />", "wrench": "<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\" />", "badge-dollar-sign": "<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\" /> <path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /> <path d=\"M12 18V6\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <path d=\"m7.5 4.27 9 5.15\" />", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "archive": "<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\" /> <path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\" /> <path d=\"M10 12h4\" />", "chart-line": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"m19 9-5 5-4-4-3 3\" />", "layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" />"};
const ic=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const $=id=>document.getElementById(id);
const n0=v=>Math.round(v).toLocaleString('en-US'),n2=v=>v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const usd=v=>(v<-0.5?'−$':'$')+n0(Math.abs(v)),usd2=v=>'$'+n2(v);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---------- models (MFG 510: Holt, Winters, aggregate planning LP, EOQ)
const des=(A,a,b,h)=>{let F=A[0],T=0;for(let t=1;t<A.length;t++){const P=F;F=a*A[t]+(1-a)*(P+T);T=b*(F-P)+(1-b)*T}return Array.from({length:h},(_,k)=>F+(k+1)*T)};
const tes=(A,a,b,g,N,h)=>{let F=0;for(let i=0;i<N;i++)F+=A[i];F/=N;let T=0;const c=A.slice(0,N).map(x=>x/F);for(let t=N;t<A.length;t++){const co=c[t%N],P=F;F=a*A[t]/co+(1-a)*(P+T);T=b*(F-P)+(1-b)*T;c[t%N]=g*A[t]/F+(1-g)*co}const L=A.length;return Array.from({length:h},(_,k)=>(F+(k+1)*T)*c[(L+k)%N])};
function simplex(c,M,b){const m=M.length,n=c.length,W=n+m+1,T=M.map((r,i)=>{const x=new Float64Array(W);r.forEach((v,j)=>x[j]=v);x[n+i]=1;x[W-1]=b[i];return x});const z=new Float64Array(W);c.forEach((v,j)=>z[j]=-v);const B=T.map((_,i)=>n+i);
  for(let it=0;it<5000;it++){let col=-1;for(let j=0;j<W-1;j++)if(z[j]<-1e-9){col=j;break}if(col<0)break;let row=-1,best=Infinity;for(let i=0;i<m;i++)if(T[i][col]>1e-9){const r=T[i][W-1]/T[i][col];if(r<best-1e-12||(Math.abs(r-best)<=1e-12&&B[i]<B[row])){best=r;row=i}}if(row<0)break;const pv=T[row][col];for(let j=0;j<W;j++)T[row][j]/=pv;for(let i=0;i<m;i++)if(i!==row&&T[i][col]){const f=T[i][col];for(let j=0;j<W;j++)T[i][j]-=f*T[row][j]}const f=z[col];for(let j=0;j<W;j++)z[j]-=f*T[row][j];B[row]=col}
  const x=new Array(n).fill(0);B.forEach((v,i)=>{if(v<n)x[v]=T[i][W-1]});return x}
function solve(d,Cap,p,h,I0){const n=d.length,c=[],M=[],b=[];for(let k=0;k<n;k++)c.push(-h*(n-k));for(let k=0;k<n;k++)c.push(p+h*(n-k));
  for(let t=0;t<n;t++){const r=new Array(2*n).fill(0);r[n+t]=1;M.push(r);b.push(Math.max(d[t],0))}
  for(let t=0;t<n;t++){const r=new Array(2*n).fill(0);r[t]=1;M.push(r);b.push(Math.max(Cap[t],0))}
  for(let t=0;t<n;t++){const r=new Array(2*n).fill(0);for(let k=0;k<=t;k++){r[k]=-1;r[n+k]=1}M.push(r);b.push(I0)}
  return simplex(c,M,b).slice(0,n).map(v=>Math.max(v,0))}
function test(X,A,p,h,I0){let inv=I0,sold=0,lost=0,held=0;const rows=A.map((a,t)=>{const st=inv,av=inv+X[t],s=Math.min(a,av),l=a-s;inv=av-s;sold+=s;lost+=l;held+=inv;return{st,av,s,l,end:inv}});return{rows,sold,lost,held,profit:p*sold-h*held}}
const score=(f,A)=>{let mad=0,mape=0;A.forEach((a,t)=>{mad+=Math.abs(f[t]-a);mape+=Math.abs(f[t]-a)/a});return{mad:mad/A.length,mape:100*mape/A.length}};
// ---------- data -> the two situations
const lab=(start,k)=>{const m=/^(\d{4})-(\d{1,2})/.exec(start);if(!m)return{m:'M'+(k+1),y:''};const t=+m[1]*12+(+m[2]-1)+k;return{m:MN[t%12],y:String(Math.floor(t/12))}};
let DATA,MODES,DEF,S;
function build(data){
  DATA=data;const D=data.D,H=data.H,n=D.length;
  const rep={hist:D.slice(0,n-H),A0:D.slice(n-H),months:[],years:[]},pl={hist:D,months:[],years:[]};
  for(let k=n-H;k<n;k++){const l=lab(data.start,k);rep.months.push(l.m);rep.years.push(l.y)}
  for(let k=n;k<n+12;k++){const l=lab(data.start,k);pl.months.push(l.m);pl.years.push(l.y)}
  rep.fc={DES:des(rep.hist,.2,.2,H),TES:tes(rep.hist,.2,.2,.2,12,H)};if(data.NET&&data.NET.length>=H)rep.fc.Network=data.NET.slice(0,H);if(data.FC)for(const k in data.FC)if(data.FC[k].length>=H)rep.fc[k]=data.FC[k].slice(0,H);
  pl.fc={DES:des(D,.2,.2,12),TES:tes(D,.2,.2,.2,12,12)};pl.A0=pl.fc.TES.slice();
  rep.span=`${rep.months[0]} ${rep.years[0]}–${rep.months[H-1]} ${rep.years[H-1]}`;pl.span=`${pl.months[0]} ${pl.years[0]}–${pl.months[11]} ${pl.years[11]}`;
  MODES={replay:rep,plan:pl};
  for(const k in MODES){const A=MODES[k].A0;MODES[k].peak=[...A.keys()].sort((a,b)=>A[b]-A[a]).slice(0,3).sort((a,b)=>a-b)}
  const mx=Math.max(...rep.A0);const cap=(data===EX||data===EX2)?1000:Math.round(mx*0.95/10)*10;
  $('cap').min=Math.round(mx*.6/10)*10;$('cap').max=Math.round(mx*1.4/10)*10;$('cap').step=Math.max(1,Math.round(mx/100));
  $('inv').max=Math.round(mx*.3/10)*10;$('inv').step=Math.max(1,Math.round(mx/100));
  DEF={mode:'replay',pol:'TES',buf:0,cap,inv:0,dem:0,peak:0,down:-1,dpct:25,p:40,h:5,A:400};
  S={...DEF};$('m-replay').textContent='Replay '+rep.span;$('m-plan').textContent='Plan '+pl.span;
}
function compute(s){
  const M=MODES[s.mode],H=M.months.length;
  const A=M.A0.map((a,i)=>a*(1+s.dem/100)*(M.peak.includes(i)?1+s.peak/100:1));
  const Cap=M.months.map((_,i)=>s.cap*(i===s.down?1-s.dpct/100:1));
  const bestX=solve(A,Cap,s.p,s.h,s.inv),best=test(bestX,A,s.p,s.h,s.inv);
  const pols={};for(const k in M.fc){const f=M.fc[k],d=f.map(v=>v*(1+s.buf/100)),X=solve(d,Cap,s.p,s.h,s.inv),ev=test(X,A,s.p,s.h,s.inv);pols[k]={k,f,d,X,ev,gap:best.profit-ev.profit,sc:score(f,A)}}
  const pol=pols[s.pol]||pols.TES,sumA=A.reduce((a,v)=>a+v,0);
  return{s,M,H,A,Cap,best,bestX,pols,pol,sumA,service:100*pol.ev.sold/sumA,capUse:100*pol.X.reduce((a,v)=>a+v,0)/Cap.reduce((a,v)=>a+v,0)};
}
const quick=(s,ch)=>compute({...s,...ch}).pol.ev.profit;
// ---------- console
const LEV=['buf','cap','inv','dem','peak','dpct','p','h','A'];
const FMT={buf:v=>v+'%',cap:v=>n0(v)+'/mo',inv:v=>n0(v)+' units',dem:v=>(v>0?'+':'')+v+'%',peak:v=>(v>0?'+':'')+v+'%',dpct:v=>v+'%',p:v=>'$'+v,h:v=>'$'+(+v).toFixed(2),A:v=>'$'+n0(v)};
const PRESETS=[
  ['Baseline','layers','',()=>({})],
  ['Demand +10%','users','u',()=>({dem:10})],['Demand −10%','users','d',()=>({dem:-10})],
  ['Peak +10%','mountain','u',()=>({peak:10})],['Peak −10%','mountain','d',()=>({peak:-10})],
  ['Capacity +15% (extra shift)','factory','u',()=>({cap:Math.round(DEF.cap*1.15)})],['Capacity −10%','factory','d',()=>({cap:Math.round(DEF.cap*.9)})],
  ['Breakdown in peak month','wrench','d',()=>({down:MODES[S.mode].peak[1],dpct:25})],
  ['Margin +25%','badge-dollar-sign','u',()=>({p:50})],['Margin −25% (price war)','badge-dollar-sign','d',()=>({p:30})],
  ['Storage cost ×2','package','u',()=>({h:10})],['Storage cost ×½','package','d',()=>({h:2.5})],
  ['Safety buffer 5%','shield','u',()=>({buf:5})],['Start with 15% of a month in stock','archive','u',()=>({inv:Math.round(DEF.cap*.15)})]];
$('presets').innerHTML=PRESETS.map((x,i)=>`<button type="button" class="chip" data-i="${i}">${ic(x[1])}${x[2]?`<span class="arr ${x[2]}">${x[2]==='u'?'▲':'▼'}</span>`:''}${x[0]}</button>`).join('');
let LABEL='';
$('presets').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=PRESETS[+b.dataset.i];S={...DEF,mode:S.mode,pol:S.pol,...x[3]()};LABEL=x[0];sync();render();markXp()};
LEV.forEach(k=>$(k).oninput=()=>{S[k]=+$(k).value;LABEL='';render()});
$('down').onchange=()=>{S.down=+$('down').value;LABEL='';render()};
$('reset').onclick=()=>{S={...DEF,mode:S.mode,pol:S.pol};LABEL='';sync();render()};
$('math').onchange=()=>document.body.classList.toggle('showmath',$('math').checked);
const setMode=m=>{S.mode=m;if(!MODES[m].fc[S.pol])S.pol='TES';S.down=-1;$('m-replay').classList.toggle('on',m==='replay');$('m-plan').classList.toggle('on',m==='plan');sync();render();setTimeout(runXp,50)};
$('m-replay').onclick=()=>setMode('replay');$('m-plan').onclick=()=>setMode('plan');
function sync(){const M=MODES[S.mode];LEV.forEach(k=>$(k).value=S[k]);
  $('down').innerHTML='<option value="-1">none</option>'+M.months.map((m,i)=>`<option value="${i}">${m} ${M.years[i]}</option>`).join('');$('down').value=S.down;
  const names=[...new Set(['DES','TES','Network',...Object.keys(MODES.replay.fc)])];$('pol').style.gridTemplateColumns=`repeat(${Math.min(names.length,3)},1fr)`;
  $('pol').innerHTML=names.map(k=>`<button type="button" data-k="${k}" class="${k===S.pol?'on':''}" ${M.fc[k]?'':`disabled title="${S.mode==='plan'?'The network needs retraining on all the data to plan ahead':'Load a forecast file from your model to compare it'}"`}>${k}</button>`).join('');
  $('pol').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.pol=b.dataset.k;sync();render()});
  $('dem-s').textContent=S.mode==='replay'?'What if customers had bought more or less than they really did.':'Customers vs our best estimate (the TES forecast).';
  $('peak-s').textContent='Peak months: '+M.peak.map(i=>M.months[i]).join(', ')+'.';}
// ---------- render
function delta(v,b,fmt,goodUp=true){const d=v-b;if(Math.abs(d)<0.005)return '<span class="eq">same as baseline</span>';const good=goodUp?d>0:d<0;return `<span class="${good?'up':'dn'}">${d>0?'▲':'▼'} ${fmt(Math.abs(d))} vs baseline</span>`}
let LAST=null,KP=[];const PREV={};
function countUp(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelectorAll('.kpi .fig-n[data-k=profit],.kpi .fig-n[data-k=storage]').forEach(el=>{const to=parseFloat(el.textContent.replace(/[^0-9.\-]/g,''))*(el.textContent.includes('−')?-1:1),k=el.dataset.k,from=PREV[k]??to;PREV[k]=to;if(Math.abs(to-from)<1)return;const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/600),e=1-Math.pow(1-p,3);el.textContent=usd(from+(to-from)*e);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
function widget(k){
  if(k.w==='gauge'){const cx=85,cy=82,r=62,ang=v=>Math.PI*(1-(Math.min(Math.max(v,k.lo),k.hi)-k.lo)/(k.hi-k.lo)),pt=(v,rr)=>[cx+rr*Math.cos(ang(v)),cy-rr*Math.sin(ang(v))];
    const arc=(a,b,c)=>{const[x1,y1]=pt(a,r),[x2,y2]=pt(b,r);return `<path d="M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}" stroke="${c}" stroke-width="16" fill="none"/>`};
    const [tx1,ty1]=pt(k.target,r-11),[tx2,ty2]=pt(k.target,r+11),[nx,ny]=pt(k.val,r-14);
    return `<svg class="wid" viewBox="0 0 170 98" role="img" aria-label="${k.t} gauge">${k.bands.map(b=>arc(b[0],b[1],b[2])).join('')}<line x1="${tx1}" y1="${ty1}" x2="${tx2}" y2="${ty2}" stroke="#18151a" stroke-width="3"/><line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#18151a" stroke-width="3.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="#18151a"/><text x="${cx-r}" y="97" font-size="10" text-anchor="middle" fill="#5c5660" style="stroke:none">${k.lo}%</text><text x="${cx+r}" y="97" font-size="10" text-anchor="middle" fill="#5c5660" style="stroke:none">${k.hi}%</text></svg>`}
  if(k.w==='thermo'){const top=8,bot=70,lvl=Math.min(k.val,k.max)/k.max,y=bot-(bot-top)*lvl,ty=bot-(bot-top)*(k.target/k.max),col=k.st==='ok'?'#3f9b5c':k.st==='warn'?'#d4a017':'#c0392b';
    return `<svg class="wid" viewBox="0 0 170 98" role="img" aria-label="${k.t} thermometer"><rect x="76" y="${top-4}" width="18" height="${bot-top+8}" rx="9" fill="#fff" stroke="#9aa0ad" stroke-width="1.5"/><rect x="80" y="${y}" width="10" height="${bot-y+4}" fill="${col}"/><circle cx="85" cy="${bot+12}" r="13" fill="${col}" stroke="#9aa0ad" stroke-width="1.5"/><line x1="70" x2="100" y1="${ty}" y2="${ty}" stroke="#18151a" stroke-width="3"/><text x="104" y="${ty+4}" font-size="11" font-weight="700" fill="#18151a" style="stroke:none">target ≤ ${k.target}%</text><text x="66" y="${top+4}" font-size="10" text-anchor="end" fill="#5c5660" style="stroke:none">${k.max}%</text><text x="66" y="${bot+3}" font-size="10" text-anchor="end" fill="#5c5660" style="stroke:none">0%</text></svg>`}
  if(k.w==='bullet'){const mn=Math.min(k.val,k.base,k.best),mx=Math.max(k.val,k.base,k.best),lo=mn-(mx-mn)*1.2-0.004*mx,hi=mx+(mx-mn)*0.08+0.001*mx,X=v=>12+146*(v-lo)/(hi-lo),bx=X(k.base),px=X(k.best),kk=v=>'$'+(v/1000).toFixed(1)+'k';
    return `<svg class="wid" viewBox="0 0 170 98" role="img" aria-label="Profit against the perfect plan and the baseline"><text x="85" y="11" font-size="10.5" text-anchor="middle" fill="#5c5660" style="stroke:none">ours · perfect ┃ · baseline ┆</text><rect x="12" y="22" width="146" height="26" rx="6" fill="#fff"/><rect x="12" y="22" width="${Math.max(4,X(k.val)-12)}" height="26" rx="6" fill="#8C1D40"/><text x="${Math.max(X(k.val)-5,52)}" y="40" font-size="11.5" font-weight="700" text-anchor="end" fill="#fff" style="stroke:none">${kk(k.val)}</text><line x1="${px}" x2="${px}" y1="17" y2="53" stroke="#18151a" stroke-width="3.5"/><line x1="${bx}" x2="${bx}" y1="17" y2="53" stroke="#1f5fbf" stroke-width="2.5" stroke-dasharray="3 2"/><text x="${Math.min(Math.max(px,34),136)}" y="66" font-size="10" text-anchor="middle" fill="#18151a" style="stroke:none">perfect ${kk(k.best)}</text><text x="${Math.min(Math.max(bx,34),136)}" y="80" font-size="10" text-anchor="middle" fill="#1f5fbf" style="stroke:none">baseline ${kk(k.base)}</text><text x="85" y="95" font-size="10" text-anchor="middle" fill="#5c5660" style="stroke:none">ours = ${(100*k.val/k.best).toFixed(1)}% of perfect</text></svg>`}
  if(k.w==='spark'){const n=k.rows.length,mx=Math.max(...k.rows,1),bw=146/n,col=k.st==='ok'?'#3f9b5c':k.st==='warn'?'#d4a017':'#c0392b';
    return `<svg class="wid" viewBox="0 0 170 98" role="img" aria-label="Units stored at each month end"><text x="85" y="12" font-size="11" text-anchor="middle" fill="#5c5660" style="stroke:none">units stored at month end</text>${k.rows.map((v,i)=>{const h=Math.max(1.5,44*v/mx),x=12+i*bw+bw*.15;return `<rect x="${x}" y="${74-h}" width="${bw*.7}" height="${h}" rx="2" fill="${v>0.5?col:'#c9ced8'}"/>${v>0.5?`<text x="${x+bw*.35}" y="${70-h}" font-size="9" text-anchor="middle" fill="#18151a" style="stroke:none">${Math.round(v)}</text>`:''}<text x="${x+bw*.35}" y="88" font-size="9" text-anchor="middle" fill="#5c5660" style="stroke:none">${k.months[i].slice(0,n>8?1:3)}</text>`}).join('')}<line x1="10" x2="160" y1="74.5" y2="74.5" stroke="#9aa0ad"/></svg>`}
  return '';
}
function render(){
  LEV.forEach(k=>{const o=$('o-'+k);if(o)o.textContent=FMT[k](S[k])});$('o-down').textContent=S.down<0?'none':MODES[S.mode].months[S.down]+' −'+S.dpct+'%';$('dpct').disabled=S.down<0;
  const R=compute(S),B=compute({...DEF,mode:S.mode,pol:S.pol,A:S.A}),M=R.M,P=R.pol,ev=P.ev,s=S;LAST=R;
  $('sub').textContent=(S.mode==='replay'?`Plans made from the history, tested on what customers really bought, ${M.span}`:`Plan for ${M.span} from all ${DATA.D.length} months of history`)+' · '+DATA.name;
  const gapPct=100*P.gap/R.best.profit,lostPct=100*ev.lost/R.sumA,stPct=100*s.h*ev.held/Math.max(ev.profit,1),dPr=ev.profit-B.pol.ev.profit;
  KP=[
    {k:'profit',t:'Profit',w:'bullet',val:ev.profit,best:R.best.profit,base:B.pol.ev.profit,v:usd(ev.profit),st:dPr>-0.5?'ok':dPr>-0.01*B.pol.ev.profit?'warn':'alert',tg:'Compared with the baseline plan',need:Math.abs(dPr)<0.5?'Same as baseline':`${dPr>0?'▲':'▼'} ${usd(Math.abs(dPr))} vs baseline`,
      info:['What it measures','Money the plan makes in the months tested: units sold times the profit per unit, minus storage.','How it is calculated',`p·ΣS − h·ΣI = ${s.p} × ${n2(ev.sold)} − ${s.h} × ${n2(ev.held)} = ${usd2(ev.profit)}`,'Target','Higher than the baseline (same policy, levers at their starting values).','Source','Step 3: the plan of Step 2, replayed against the demand.']},
    {k:'served',t:'Customers served',w:'gauge',val:R.service,lo:80,hi:100,bands:[[80,95,'#e9a6a6'],[95,98,'#f3d38a'],[98,100,'#a8d8b4']],target:98,v:R.service.toFixed(2)+'%',st:R.service>=98?'ok':R.service>=95?'warn':'alert',tg:'Target ≥ 98%',need:R.service>=98?`On target · margin ${(R.service-98).toFixed(2)} pts`:`Needs +${(98-R.service).toFixed(2)} pts to reach the target`,
      info:['What it measures','Share of customer demand the plan actually delivered (fill rate).','How it is calculated',`ΣS ÷ ΣA = ${n2(ev.sold)} ÷ ${n2(R.sumA)} = ${R.service.toFixed(2)}%`,'Target','At least 98%. Between 95% and 98% is a warning.','Source','Step 3 ledger: sold = min(demand, available).']},
    {k:'lost',t:'Sales lost',w:'thermo',val:lostPct,max:10,target:2,v:n0(ev.lost)+' units',st:lostPct<=2?'ok':lostPct<=4?'warn':'alert',tg:`${lostPct.toFixed(2)}% of demand · target ≤ 2%`,need:`Worth ${usd(s.p*ev.lost)} of profit`,
      info:['What it measures','Customers who wanted the product when the plant had nothing left to sell. They are gone: no back orders.','How it is calculated',`ΣL = Σ(Aₜ − Sₜ) = ${n2(ev.lost)} units = ${lostPct.toFixed(2)}% of demand`,'Target','At most 2% of demand.','Source','Step 3 ledger, month by month.']},
    {k:'storage',t:'Storage cost',w:'spark',rows:ev.rows.map(r=>r.end),months:M.months,v:usd(s.h*ev.held),st:stPct<=1?'ok':stPct<=2?'warn':'alert',tg:`${stPct.toFixed(2)}% of profit · target ≤ 1%`,need:`${n0(ev.held)} unit-months stored`,
      info:['What it measures','What it costs to keep finished units from one month to the next.','How it is calculated',`h·ΣI = ${s.h} × ${n2(ev.held)} = ${usd2(s.h*ev.held)}`,'Target','At most 1% of profit.','Source','Step 3 ledger: units left at each month end.']},
    {k:'cap',t:'Capacity used',w:'gauge',val:R.capUse,lo:0,hi:100,bands:[[0,70,'#e9a6a6'],[70,85,'#f3d38a'],[85,98,'#a8d8b4'],[98,100,'#f3d38a']],target:85,v:R.capUse.toFixed(1)+'%',st:R.capUse>=85&&R.capUse<=98?'ok':R.capUse>=70?'warn':'alert',tg:'Healthy band 85–98%',need:R.capUse>98?'Running flat out: no room for surprises':R.capUse>=85?'In the healthy band':`Needs +${(85-R.capUse).toFixed(1)} pts to reach the band`,
      info:['What it measures','How much of the line\'s capacity the plan uses over the period.','How it is calculated',`ΣX ÷ ΣC = ${n2(P.X.reduce((a,v)=>a+v,0))} ÷ ${n0(R.Cap.reduce((a,v)=>a+v,0))}`,'Target','85–98%: busy, but with some room left. Above 98% any surprise becomes a lost sale.','Source','Step 2 plan (production Xₜ) and the capacity lever.']},
    {k:'gap',t:'Gap to a perfect plan',w:'thermo',val:gapPct,max:5,target:1,v:usd(P.gap),st:gapPct<=1?'ok':gapPct<=2?'warn':'alert',tg:`${gapPct.toFixed(2)}% of best profit · target ≤ 1%`,need:gapPct<=1?`On target · margin ${(1-gapPct).toFixed(2)} pts`:`Needs −${(gapPct-1).toFixed(2)} pts to reach the target`,
      info:['What it measures','The cost of the forecast error: what a plan that knew the demand would have earned on top of ours.','How it is calculated',`best ${usd2(R.best.profit)} − ours ${usd2(ev.profit)} = ${usd2(P.gap)} = p·(ΣL − L*) + h·(ΣI − I*)`,'Target','At most 1% of the best possible profit.','Source','Step 3: the plan solved with dₜ = Aₜ.']}];
  $('kpis').innerHTML=KP.map((k,i)=>`<div class="kpi ${k.st}">${i===0?'<span class="stp c3" style="margin-bottom:4px">Step 3 · Evaluate</span>':''}<div class="hd"><i class="dot"></i>${k.t}</div><button type="button" class="qbtn" data-i="${i}" aria-label="What is ${k.t}?">?</button>${widget(k)}<div class="fig-n" data-k="${k.k}">${k.v}</div><div class="tg">${k.tg}</div><div class="need">${k.need}</div><div class="math">${k.info[3]}</div></div>`).join('');
  $('kpis').querySelectorAll('.qbtn').forEach(b=>b.onclick=()=>{const k=KP[+b.dataset.i];$('mi-t').textContent=k.t;$('mi-b').innerHTML=[0,2,4,6].map(j=>`<p style="margin:6px 0"><b>${k.info[j]}:</b> ${k.info[j+1]}</p>`).join('');openM('mod-info')});
  $('b-title').textContent=` ${P.k} policy${s.buf?` + ${s.buf}% buffer`:''} · ${M.span}`;
  drawChart(R);brief(R,B);bridge(R);league(R);tornado(R);ledger(R);warehouse(R);assum(R);countUp();if(typeof markXp==='function')markXp();if(VIEW==='proj')renderProj();
}
function drawChart(R){const sv=$('chart'),W=sv.clientWidth,H=sv.clientHeight;if(!W)return;
  const P=R.pol,A=R.A,X=P.X,d=P.d,n=A.length,m={l:62,r:10,t:26,b:60};
  const lo=Math.floor(Math.min(...A,...X,...d,...R.Cap)*0.85/50)*50,hi=Math.ceil(Math.max(...A,...X,...d,...R.Cap)*1.06/50)*50;
  const y=v=>m.t+(H-m.t-m.b)*(1-(v-lo)/(hi-lo)),bw=(W-m.l-m.r)/n,cx=i=>m.l+bw*(i+.5),narrow=W<520||n>8;
  let g='';const step=(hi-lo)/5;
  for(let v=lo;v<=hi+1;v+=step)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mut)">${n0(v)}</text>`;
  A.forEach((a,i)=>{const own=Math.min(X[i],d[i]),ext=X[i]-own,x0=cx(i)-bw*.32,w=bw*.64;
    g+=`<rect x="${x0}" y="${y(own)}" width="${w}" height="${Math.max(0,y(lo)-y(own))}" fill="var(--grey)"><title>${R.M.months[i]}: made ${n2(X[i])}</title></rect>`;
    if(ext>0.5)g+=`<rect x="${x0}" y="${y(X[i])}" width="${w}" height="${y(own)-y(X[i])}" fill="var(--gold)"/><text x="${cx(i)}" y="${y(X[i])-5}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">+${n0(ext)}</text>`;
    const r=P.ev.rows[i];
    if(r.l>0.5)g+=`<rect x="${cx(i)+bw*.34}" y="${y(a)}" width="${Math.max(4,bw*.08)}" height="${y(a-r.l)-y(a)}" fill="var(--lost)"/>`;
    g+=`<text x="${cx(i)}" y="${H-m.b+16}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${R.M.months[i]}</text>`;
    const tag=r.l>0.5?`<tspan fill="var(--lost)" font-weight="700">−${n0(r.l)}${narrow?'':' lost'}</tspan>`:r.end>0.5&&!narrow?`<tspan fill="var(--mut)">${n0(r.end)} stored</tspan>`:'';
    if(tag)g+=`<text x="${cx(i)}" y="${H-m.b+31}" text-anchor="middle" font-size="11">${tag}</text>`;});
  let cp='';R.Cap.forEach((c,i)=>{cp+=(i?'L':'M')+(m.l+bw*i)+' '+y(c)+' L'+(m.l+bw*(i+1))+' '+y(c)+' '});
  g+=`<path d="${cp}" fill="none" stroke="var(--mar)" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${W-m.r}" y="${y(R.Cap[n-1])-6}" text-anchor="end" font-size="11" font-weight="700" fill="var(--mar2)">capacity</text>`;
  g+=`<path d="${d.map((v,i)=>(i?'L':'M')+cx(i)+' '+y(v)).join(' ')}" fill="none" stroke="var(--good)" stroke-width="2" stroke-dasharray="4 4"/>`;
  g+=`<path d="${A.map((v,i)=>(i?'L':'M')+cx(i)+' '+y(v)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
  A.forEach((a,i)=>{g+=`<circle cx="${cx(i)}" cy="${y(a)}" r="4.5" fill="var(--ink)"><title>customers wanted ${n2(a)}</title></circle>`;if(!narrow)g+=`<text x="${cx(i)-8}" y="${y(a)-9}" text-anchor="end" font-size="11" font-weight="600" fill="var(--ink)">${n0(a)}</text>`});
  g+=`<text transform="translate(14 ${(H-m.b+m.t)/2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="600" fill="var(--mut)">units per month</text><text x="${(W+m.l)/2}" y="${H-6}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--mut)">month (${R.M.span})</text>`;
  sv.innerHTML=g;}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function brief(R,B){const P=R.pol,ev=P.ev,s=S,mo=R.M.months,label=LABEL,M=(t,c='')=>`<mark class="${c}">${t}</mark>`;
  const lostM=ev.rows.map((r,i)=>r.l>0.5?i:-1).filter(i=>i>=0);
  const early=P.X.map((x,i)=>x-P.d[i]>0.5?i:-1).filter(i=>i>=0),earlyU=early.reduce((a,i)=>a+P.X[i]-P.d[i],0);
  const dP=ev.profit-B.pol.ev.profit,li=[];
  li.push(`${label&&label!=='Baseline'?`<b>Scenario: ${label}.</b> `:''}We earn ${M(usd(ev.profit))} and serve ${M(R.service.toFixed(2)+'%')} of customer demand${Math.abs(dP)>0.5?`: ${M(usd(Math.abs(dP))+(dP>0?' more':' less'),dP>0?'good':'bad')} than the baseline`:''}.`);
  if(lostM.length){const cap=lostM.filter(i=>R.A[i]>R.Cap[i]),low=lostM.filter(i=>R.A[i]<=R.Cap[i]);
    li.push(`We turn away ${M(n0(ev.lost)+' units','bad')} (${usd(s.p*ev.lost)} of profit) in ${list(lostM.map(i=>mo[i]))}.`);
    if(cap.length)li.push(`${list(cap.map(i=>mo[i]))}: customers wanted ${M('more than the line can make')}, and not enough was built before.`);
    if(low.length)li.push(`${list(low.map(i=>mo[i]))}: the plan ${M('expected fewer customers')} than came.`);
    if(R.best.lost>0.5)li.push(`${M(n0(R.best.lost)+' units','bad')} would be lost even with perfect foresight: a ${M('capacity problem')}, not a forecast problem.`);}
  else li.push(`${M('No customer is turned away.','good')}`);
  if(earlyU>0.5)li.push(`We ${M('build '+n0(earlyU)+' units early')} in ${list(early.map(i=>mo[i]))}: storing costs $${s.h} a month, a lost sale $${s.p}, so early building pays for up to ${M((s.p/s.h).toFixed(1)+' months')}.`);
  const lostPart=s.p*(ev.lost-R.best.lost),stockPart=s.h*(ev.held-R.best.held);
  li.push(`A plan that knew demand would earn ${usd(R.best.profit)}. We leave ${M(usd(P.gap)+' on the table',P.gap>0.5?'bad':'good')}${P.gap>0.5?`: ${usd(lostPart)} in lost sales${Math.abs(stockPart)>0.5?(stockPart>0?`, plus ${usd(stockPart)} in extra stock`:`, minus ${usd(-stockPart)} saved on stock`):''}`:''}.`);
  if(s.mode==='replay'){const ks=Object.keys(R.pols),acc=ks.reduce((a,b)=>R.pols[a].sc.mape<=R.pols[b].sc.mape?a:b),top=ks.reduce((a,b)=>R.pols[a].ev.profit>=R.pols[b].ev.profit?a:b);
    li.push(acc===top?`The most accurate forecast (${M(acc)}, MAPE ${R.pols[acc].sc.mape.toFixed(2)}%) also gives the most profitable plan.`:`Most accurate: ${M(acc+' (MAPE '+R.pols[acc].sc.mape.toFixed(2)+'%)')}. Most profitable: ${M(top)}. A unit short costs $${s.p}, a unit extra only $${s.h}, and ${M('MAPE weighs both the same')}.`)}
  let h='<ul>'+li.map(x=>`<li>${x}</li>`).join('')+'</ul>';
  if(s.mode==='plan'&&s.pol==='TES'&&s.dem===0&&s.peak===0)h+=`<p class="note">When planning ahead the market is assumed to follow the TES forecast, so the TES plan looks perfect. Move the demand levers to stress it.</p>`;
  const opts=[['raise the safety buffer by 3 points',{buf:Math.min(s.buf+3,15)}],['lower the safety buffer by 3 points',{buf:Math.max(s.buf-3,0)}],['add 5% capacity',{cap:Math.round(s.cap*1.05)}]];
  Object.keys(R.pols).forEach(k=>k!==s.pol&&opts.push([`switch to the ${k} forecast`,{pol:k}]));
  const sc=opts.map(o=>[o[0],quick(s,o[1])-ev.profit]).sort((a,b)=>b[1]-a[1]);
  h+=sc[0][1]>0.5?`<div class="move"><span class="stp c4">Step 4</span><b>Best single move:</b> ${sc[0][0]}, worth <b>+${usd(sc[0][1])}</b>. ${sc[1]&&sc[1][1]>0.5?`Next: ${sc[1][0]} (+${usd(sc[1][1])}).`:''}</div>`:`<div class="move"><b>No single move</b> among buffer ±3 points, +5% capacity or another forecast improves profit from here.</div>`;
  $('brief').innerHTML=h;}
function bridge(R){const P=R.pol,ev=P.ev,s=S,b=R.best,lp=s.p*(ev.lost-b.lost),sp=s.h*(ev.held-b.held),gap=P.gap;
  const vals=[0,lp,lp+sp,gap],mn=Math.min(...vals),mx=Math.max(...vals,1),span=mx-mn||1,X=v=>100*(v-mn)/span;
  const row=(lab,a,c,col,v,note)=>`<div class="br"><span>${lab}</span><div class="t" style="background:#fff"><i style="left:${X(Math.min(a,c))}%;width:${Math.max(X(Math.max(a,c))-X(Math.min(a,c)),.8)}%;background:${col}"></i><i style="left:${X(0)}%;width:2px;background:#18151a"></i></div><span class="v">${v}</span></div>${note?`<p class="note" style="margin:-2px 0 6px">${note}</p>`:''}`;
  $('bridge').innerHTML=`<p style="margin:0 0 8px;font-size:14px">A plan that knew the demand earns <b>${usd(b.profit)}</b>; ours earns <b>${usd(ev.profit)}</b>. The difference, <b>${usd(gap)}</b>, comes from two places:</p>`+
    row('Lost sales',0,lp,'var(--bad)',(lp>=0?'+':'−')+usd(Math.abs(lp)),`$${s.p} × ${n2(Math.abs(ev.lost-b.lost))} units ${lp>=0?'more':'fewer'} lost than the perfect plan`)+
    row('Stock',lp,lp+sp,sp>=0?'var(--bad)':'var(--good)',(sp>=0?'+':'−')+usd(Math.abs(sp)),`$${s.h} × ${n2(Math.abs(ev.held-b.held))} unit-months ${sp>=0?'more':'less'} stored than the perfect plan`)+
    row('= Gap',0,gap,'var(--mar)',usd(gap),'')+`<div class="hx"><span>${usd(mn)}</span><span>scale in dollars, from the perfect plan (0)</span><span>${usd(mx)}</span></div>`;}
function league(R){const ks=Object.keys(R.pols),rep=S.mode==='replay';
  $('league').innerHTML=`<thead><tr><th>Policy</th>${rep?'<th>MAPE</th>':''}<th>Profit</th><th>Served</th><th>Gap</th></tr></thead><tbody>`+ks.map(k=>{const p=R.pols[k];return `<tr class="click ${k===S.pol?'sel':''}" data-k="${k}"><td>${k}${S.buf?` +${S.buf}%`:''}</td>${rep?`<td>${p.sc.mape.toFixed(2)}%</td>`:''}<td>${usd(p.ev.profit)}</td><td>${(100*p.ev.sold/R.sumA).toFixed(1)}%</td><td>${usd(p.gap)}</td></tr>`}).join('')+`<tr><td>Perfect plan</td>${rep?'<td></td>':''}<td>${usd(R.best.profit)}</td><td>${(100*R.best.sold/R.sumA).toFixed(1)}%</td><td>$0</td></tr></tbody>`;
  $('league').querySelectorAll('tr.click').forEach(r=>r.onclick=()=>{S.pol=r.dataset.k;sync();render()});}
function tornado(R){const s=S,base=R.pol.ev.profit;
  const L=[['Demand ±10%',{dem:s.dem-10},{dem:s.dem+10}],['Capacity ±10%',{cap:s.cap*.9},{cap:s.cap*1.1}],['Margin ±10%',{p:s.p*.9},{p:s.p*1.1}],['Storage cost ±50%',{h:s.h*1.5},{h:s.h*.5}],['Buffer ±3 pts',{buf:Math.max(s.buf-3,0)},{buf:s.buf+3}]];
  const rows=L.map(x=>{const a=quick(s,x[1])-base,b=quick(s,x[2])-base;return[x[0],Math.min(a,b),Math.max(a,b)]}).sort((a,b)=>(b[2]-b[1])-(a[2]-a[1]));
  const mx=Math.max(...rows.map(r=>Math.max(-r[1],r[2])),1);
  $('tornado').innerHTML=rows.map(r=>`<div class="tor"><span>${r[0]}</span><div class="h lft"><i style="width:${Math.max(0,-r[1])/mx*100}%"></i></div><div class="h rgt"><i style="width:${Math.max(0,r[2])/mx*100}%"></i></div></div><div class="tor"><span></span><span class="n" style="text-align:right">${r[1]<-0.5?'−'+usd(-r[1]):'$0'}</span><span class="n">${r[2]>0.5?'+'+usd(r[2]):'$0'}</span></div>`).join('');}
function ledger(R){const P=R.pol,M=R.M;
  $('ledger').innerHTML='<thead><tr><th>Month</th><th>Forecast</th><th>Planned for</th><th>Made</th><th>Capacity</th><th>Customers</th><th>Sold</th><th>Lost</th><th>Stored</th></tr></thead><tbody>'+
    P.ev.rows.map((r,i)=>`<tr><td>${M.months[i]}</td><td>${n2(P.f[i])}</td><td>${n2(P.d[i])}</td><td>${n2(P.X[i])}</td><td>${n0(R.Cap[i])}</td><td>${n2(R.A[i])}</td><td>${n2(r.s)}</td><td style="color:${r.l>0.5?'var(--lost)':'inherit'};font-weight:${r.l>0.5?700:400}">${n2(r.l)}</td><td>${n2(r.end)}</td></tr>`).join('')+
    `<tr><td><b>Total</b></td><td>${n2(P.f.reduce((a,v)=>a+v,0))}</td><td>${n2(P.d.reduce((a,v)=>a+v,0))}</td><td>${n2(P.X.reduce((a,v)=>a+v,0))}</td><td></td><td>${n2(R.sumA)}</td><td>${n2(P.ev.sold)}</td><td>${n2(P.ev.lost)}</td><td>${n2(P.ev.held)}</td></tr></tbody>`;}
function warehouse(R){const P=R.pol,s=S,n=R.H,h=s.h,A=s.A;
  const Df=P.d.reduce((a,v)=>a+v,0)/n,Da=R.sumA/n,Q=Math.sqrt(2*A*Df/h),Qs=Math.sqrt(2*A*Da/h),C=q=>h*q/2+A*Da/q,cw=n*(C(Q)-C(Qs)),pw=100*cw/(n*C(Qs)),pp=100*P.gap/R.best.profit;
  const k=1+pp/100,r=k+Math.sqrt(k*k-1);
  const fw=v=>Math.abs(v)<0.005&&v!==0?'$'+v.toFixed(4):'$'+n2(v);
  $('wh').innerHTML=`<p style="margin:0 0 6px;font-size:14px">A warehouse with no capacity limit orders lots of Q units using the same ${P.k}${s.buf?` + ${s.buf}%`:''} forecast.</p>
   <div class="wh"><div><small>Lot size from the forecast</small><span class="fig-n">${n2(Q)}</span><small>best lot Q* = ${n2(Qs)}</small></div><div><small>Cost of the error</small><span class="fig-n">${fw(cw)}</span><small>${pw<0.01?pw.toFixed(5):pw.toFixed(3)}% of its cost</small></div></div>
   <p style="margin:6px 0;font-size:14px">The plant loses <b>${usd(P.gap)}</b> (${pp.toFixed(2)}%) from the same forecast. ${cw>1e-9?`That is about <b>${n0(P.gap/cw)}×</b> more.`:''} The warehouse only sees the average over ${n} months (errors cancel), Q grows with √D, and the cost curve is flat near Q*. ${pp>0.005?`It would lose ${pp.toFixed(2)}% only if the forecast mean were ${(r*r).toFixed(2)}× or ${(1/(r*r)).toFixed(2)}× the real mean.`:''}</p>`;}
function assum(R){const M=R.M,s=S,ch=(k,txt)=>`<li class="${s[k]!==DEF[k]?'ch':''}">${txt}${s[k]!==DEF[k]?` (baseline ${FMT[k]?FMT[k](DEF[k]):'none'})`:''}</li>`;
  const n=DATA.D.length,H=DATA.H;
  $('assum').innerHTML=[`<li>${s.mode==='replay'?`Plans made from the first ${n-H} months; the demand of ${M.span} is unknown to them`:`Plan from all ${n} months; future demand assumed to follow the TES forecast`}</li>`,
    `<li class="${s.pol!=='TES'?'ch':''}">Forecast: ${s.pol}${s.pol==='DES'?' (α = β = 0.2, no season)':s.pol==='TES'?' (α = β = γ = 0.2, 12-month season)':' (12 lags + month, 2×64 ReLU, from the notebook)'}</li>`,
    ch('buf','Safety buffer '+FMT.buf(s.buf)),ch('cap','Capacity '+FMT.cap(s.cap)),ch('inv','Starting stock '+FMT.inv(s.inv)),ch('dem','Demand change '+FMT.dem(s.dem)),ch('peak',`Peak change ${FMT.peak(s.peak)} (${M.peak.map(i=>M.months[i]).join(', ')})`),
    `<li class="${s.down>=0?'ch':''}">Breakdown: ${s.down<0?'none':`${M.months[s.down]}, −${s.dpct}% capacity`}</li>`,ch('p','Profit per unit '+FMT.p(s.p)),ch('h','Storage per unit-month '+FMT.h(s.h)),ch('A','Warehouse setup per order '+FMT.A(s.A)),
    '<li>Lost sales are gone (no back orders); units may be fractional, as in the course LP</li>'].join('');
  $('src').textContent=`Data: ${DATA.name}. Models: Holt and Winters smoothing, the aggregate planning LP of Lecture 3, the month-by-month test of the project guide, EOQ of Lecture 4.`;}

// ---------- scenario explorer: every combination of the drifts
const XL={dem:[-10,0,10],peak:[-10,0,10],capf:[.9,1,1.1],down:[0,1],pf:[.75,1,1.25],hf:[.5,1,2],buf:[0,5,10]};
let XP=null,XPrun=0;
function runXp(){const run=++XPrun,mode=S.mode,M=MODES[mode],H=M.months.length,pols=Object.keys(M.fc),res=[],combos=[];
  for(const dem of XL.dem)for(const pk of XL.peak)for(const cf of XL.capf)for(const dn of XL.down)for(const pf of XL.pf)for(const hf of XL.hf)combos.push({dem,pk,cf,dn,pf,hf});
  const total=combos.length*XL.buf.length*pols.length;
  $('xp-what').textContent=`${XL.dem.length} demand levels × ${XL.peak.length} peak levels × ${XL.capf.length} capacities × ${XL.down.length} breakdown options × ${XL.pf.length} margins × ${XL.hf.length} storage costs × ${XL.buf.length} buffers × ${pols.length} forecasts = ${total.toLocaleString('en-US')} scenarios (${M.span}). The levers are continuous, so the real number of situations is unlimited; this grid covers the realistic range.`;
  let i=0;const step=()=>{if(run!==XPrun)return;const t0=performance.now();
    while(i<combos.length&&performance.now()-t0<40){const c=combos[i++],p=DEF.p*c.pf,h=DEF.h*c.hf,cap=DEF.cap*c.cf,dn=c.dn?M.peak[1]:-1;
      const A=M.A0.map((a,k)=>a*(1+c.dem/100)*(M.peak.includes(k)?1+c.pk/100:1)),Cap=M.months.map((_,k)=>cap*(k===dn?.75:1));
      const best=test(solve(A,Cap,p,h,0),A,p,h,0),sumA=A.reduce((a,v)=>a+v,0);
      for(const buf of XL.buf)for(const pol of pols){const ev=test(solve(M.fc[pol].map(v=>v*(1+buf/100)),Cap,p,h,0),A,p,h,0);
        res.push({...c,buf,pol,profit:ev.profit,gap:best.profit-ev.profit,served:100*ev.sold/sumA})}}
    $('xp-sum').innerHTML=`<div><b>${Math.round(100*i/combos.length)}%</b><span>running ${total.toLocaleString('en-US')} scenarios…</span></div>`;
    if(i<combos.length)setTimeout(step,0);else{XP={res,pols,mode,total};renderXp()}};
  step();}
const xTags=r=>{const t=[];if(r.dem)t.push([`Demand ${r.dem>0?'+':'−'}${Math.abs(r.dem)}%`,'users',r.dem>0?'u':'d']);if(r.pk)t.push([`Peak ${r.pk>0?'+':'−'}${Math.abs(r.pk)}%`,'mountain',r.pk>0?'u':'d']);if(r.cf!==1)t.push([`Capacity ${n0(DEF.cap*r.cf)}`,'factory',r.cf>1?'u':'d']);if(r.dn)t.push([`Breakdown ${MODES[XP.mode].months[MODES[XP.mode].peak[1]]}`,'wrench','d']);if(r.pf!==1)t.push([`Margin $${DEF.p*r.pf}`,'badge-dollar-sign',r.pf>1?'u':'d']);if(r.hf!==1)t.push([`Storage $${DEF.h*r.hf}`,'package',r.hf>1?'u':'d']);if(r.buf)t.push([`Buffer ${r.buf}%`,'shield','u']);
  return t.length?t.map(x=>`<span class="tag">${ic(x[1])}<b class="arr ${x[2]}" style="color:${x[2]==='u'?'#1f5fbf':'#c25400'}">${x[2]==='u'?'▲':'▼'}</b>${x[0]}</span>`).join(''):'<span class="tag">Baseline</span>'};
const PCOL={DES:'#dff1c9',TES:'#cdeefb',Network:'#f6e3b0'},PEXTRA=['#e5d9f5','#fbd9e3','#d9f2ec'];
const pcol=(k,pols)=>PCOL[k]||PEXTRA[pols.indexOf(k)%3];
function renderXp(){const {res,pols,total}=XP,pr=res.map(r=>r.profit).sort((a,b)=>a-b),lo=pr[0],hi=pr[pr.length-1],med=pr[Math.floor(pr.length/2)],ok=res.filter(r=>r.served>=98).length;
  $('xp-sum').innerHTML=`<div><b>${total.toLocaleString('en-US')}</b><span>scenarios run</span></div><div><b>${usd(med)}</b><span>median profit</span></div><div><b>${usd(lo)}</b><span>worst case</span></div><div><b>${usd(hi)}</b><span>best case</span></div>`;
  const nb=24,bins=new Array(nb).fill(0);res.forEach(r=>bins[Math.min(nb-1,Math.floor((r.profit-lo)/(hi-lo+1e-9)*nb))]++);const mx=Math.max(...bins);
  XP.lo=lo;XP.hi=hi;XP.nb=nb;{const W=520,H=250,m={l:56,r:12,t:12,b:56},bw=(W-m.l-m.r)/nb,ymax=Math.ceil(mx/50)*50,Y=v=>m.t+(H-m.t-m.b)*(1-v/ymax);let g='';
    for(let v=0;v<=ymax;v+=ymax/5)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee"/><text x="${m.l-6}" y="${Y(v)+4}" font-size="11" text-anchor="end" fill="#666">${v}</text>`;
    bins.forEach((b,i)=>g+=`<rect class="hb" data-b="${i}" x="${m.l+i*bw+1}" y="${Y(b)}" width="${bw-2}" height="${Y(0)-Y(b)}" fill="#9db5d9" rx="2"><title>${b} scenarios between ${usd(lo+(hi-lo)*i/nb)} and ${usd(lo+(hi-lo)*(i+1)/nb)}</title></rect>`);
    for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4;g+=`<text x="${m.l+(W-m.l-m.r)*k/4}" y="${H-m.b+16}" font-size="11" text-anchor="middle" fill="#666">$${(v/1000).toFixed(0)}k</text>`}
    g+=axT(W,H,{...m,b:m.b-4},'profit of the scenario ($)','number of scenarios');$('xp-hist').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
  const sit={};res.forEach(r=>{const key=[r.dem,r.pk,r.cf,r.dn,r.pf,r.hf,r.buf].join('|');(sit[key]=sit[key]||[]).push(r)});XP.sit=sit;
  const wins={};pols.forEach(p=>wins[p]=0);Object.values(sit).forEach(a=>{wins[a.reduce((x,y)=>y.profit>x.profit?y:x).pol]++});const ns=Object.keys(sit).length;
  $('xp-win').innerHTML=pols.map(p=>`<div class="br"><span>${p}</span><div class="t" style="background:#fff"><i style="left:0;width:${100*wins[p]/ns}%;background:${pcol(p,pols).replace('#','#')};filter:saturate(2.5) brightness(.85)"></i></div><span class="v">${wins[p]} of ${ns}</span></div>`).join('')+`<p class="note" style="margin:4px 0 0">${(100*ok/res.length).toFixed(0)}% of all scenarios serve at least 98% of customers.</p>`;
  const bsit={};res.forEach(r=>{const key=[r.dem,r.pk,r.cf,r.dn,r.pf,r.hf,r.pol].join('|');if(!bsit[key]||r.profit>bsit[key].profit)bsit[key]=r});const bw={};XL.buf.forEach(b=>bw[b]=0);Object.values(bsit).forEach(r=>bw[r.buf]++);const nbs=Object.keys(bsit).length;
  $('xp-buf').innerHTML=XL.buf.map(b=>`<div class="br"><span>${ic('shield')} ${b}%</span><div class="t" style="background:#fff"><i style="left:0;width:${100*bw[b]/nbs}%;background:#2f7d4f"></i></div><span class="v">${(100*bw[b]/nbs).toFixed(0)}%</span></div>`).join('');
  const srt=res.slice().sort((a,b)=>a.profit-b.profit),w=srt[0],b=srt[srt.length-1];
  $('xp-wb').innerHTML=[['▼ Worst','#c25400',w],['▲ Best','#1f5fbf',b]].map(([t,c,r])=>`<div style="background:#fff;border-radius:10px;padding:8px 10px;margin-bottom:6px;font-size:13px"><b style="color:${c}">${t}: ${usd(r.profit)}</b> · ${r.pol}<div class="xrow" style="margin-top:4px">${xTags(r)}</div></div>`).join('');
  const sel=(id,vals,fmt,cur)=>{const e=$(id);if(!e.options.length||e.dataset.mode!==XP.mode){e.innerHTML=vals.map(v=>`<option value="${v}">${fmt(v)}</option>`).join('');e.dataset.mode=XP.mode}const near=vals.reduce((a,b)=>Math.abs(b-cur)<Math.abs(a-cur)?b:a);if(!e.dataset.touched)e.value=String(near);e.onchange=()=>{e.dataset.touched=1;drawHm()}};
  sel('xf-p',XL.pf,v=>'$'+(DEF.p*v),S.p/DEF.p);sel('xf-h',XL.hf,v=>'$'+(DEF.h*v),S.h/DEF.h);sel('xf-b',XL.buf,v=>v+'%',S.buf);
  $('xp-key').innerHTML=pols.map(p=>`<span><i class="sw" style="background:${pcol(p,pols)};border:1px solid #bbb"></i>${p} wins</span>`).join('')+'<span><i class="sw" style="outline:2px solid #18151a"></i>baseline situation</span>';
  drawHm();markXp();}
function drawHm(){if(!XP)return;const {pols}=XP,pf=+$('xf-p').value,hf=+$('xf-h').value,buf=+$('xf-b').value,M=MODES[XP.mode],brk=M.months[M.peak[1]];
  const cols=[];XL.capf.forEach(cf=>XL.down.forEach(dn=>cols.push({cf,dn})));const rows=[];XL.dem.forEach(dem=>XL.peak.forEach(pk=>rows.push({dem,pk})));
  const sg=v=>v>0?'+'+v+'%':v<0?'−'+Math.abs(v)+'%':'0%';
  let h=`<thead><tr><th class="rh">Demand · Peak ↓ &nbsp; Capacity →</th>${cols.map(c=>`<th>${n0(DEF.cap*c.cf)}${c.dn?`<br><span style="color:#c25400">${ic('wrench')} ${brk}</span>`:'<br><span class="note">no breakdown</span>'}</th>`).join('')}</tr></thead><tbody>`;
  rows.forEach(r=>{h+=`<tr><th class="rh">${ic('users')} ${sg(r.dem)} · ${ic('mountain')} ${sg(r.pk)}</th>`;cols.forEach(c=>{const a=XP.sit[[r.dem,r.pk,c.cf,c.dn,pf,hf,buf].join('|')];if(!a){h+='<td></td>';return}const srt=a.slice().sort((x,y)=>y.profit-x.profit),w=srt[0],m2=srt[1];
    const base=r.dem===0&&r.pk===0&&c.cf===1&&!c.dn;h+=`<td class="${base?'base':''}" style="background:${pcol(w.pol,pols)}" data-k="${[r.dem,r.pk,c.cf,c.dn,pf,hf,buf,w.pol].join('|')}" title="${srt.map(x=>x.pol+' '+usd(x.profit)).join(' · ')}"><b>${w.pol}</b>$${(w.profit/1000).toFixed(1)}k<br><small>${m2?'+'+usd(w.profit-m2.profit)+' vs '+m2.pol:''}</small></td>`});h+='</tr>'});
  $('xp-hm').innerHTML=h+'</tbody>';
  $('xp-hm').querySelectorAll('td[data-k]').forEach(td=>td.onclick=()=>{const [dem,pk,cf,dn,pf2,hf2,b2,pol]=td.dataset.k.split('|');S={...DEF,mode:XP.mode,pol,dem:+dem,peak:+pk,cap:Math.round(DEF.cap*+cf),down:+dn?MODES[XP.mode].peak[1]:-1,dpct:25,p:DEF.p*+pf2,h:DEF.h*+hf2,buf:+b2};LABEL='Explorer case';sync();render();window.scrollTo({top:0,behavior:'smooth'})});}
function markXp(){if(!XP||!LAST||XP.mode!==S.mode)return;const b=Math.min(XP.nb-1,Math.max(0,Math.floor((LAST.pol.ev.profit-XP.lo)/(XP.hi-XP.lo+1e-9)*XP.nb)));document.querySelectorAll('#xp-hist .hb').forEach(e=>e.setAttribute('fill',+e.dataset.b===b?'#8C1D40':'#9db5d9'))}

// ---------- project view: compare all models, as in the slides
let VIEW='board';
const axT=(W,H,m,xt,yt)=>`<text transform="translate(14 ${(H-m.b+m.t)/2}) rotate(-90)" text-anchor="middle" font-size="13" font-weight="600" fill="#5c5660">${yt}</text><text x="${(W+m.l-m.r)/2}" y="${H-m.b+38}" text-anchor="middle" font-size="13" font-weight="600" fill="#5c5660">${xt}</text>`;
const MCOL={DES:'#5a9a16',TES:'#0088c2',Network:'#b88600'},MX=['#7B4FA0','#c2185b','#00897b'];
const mcol=(k,i)=>MCOL[k]||MX[i%3];
const tbl=(head,rows,o={})=>'<table><thead><tr>'+head.map(h=>`<th>${h}</th>`).join('')+'</tr></thead><tbody>'+rows.map((r,i)=>`<tr class="${o.rc?o.rc(i):''}">`+r.map((c,j)=>`<td class="${o.cc?o.cc(i,j):''}">${c}</td>`).join('')+'</tr>').join('')+'</tbody></table>';
function svgLine(cats,ser,cap,W=760,H=380,xt='month',yt='units per month'){const m={l:66,r:16,t:16,b:84},all=ser.flatMap(x=>x.v).concat(cap?[cap]:[]),lo=Math.floor(Math.min(...all)*.95/50)*50,hi=Math.ceil(Math.max(...all)*1.03/50)*50,X=i=>m.l+(W-m.l-m.r)*i/(cats.length-1),Y=v=>m.t+(H-m.t-m.b)*(1-(v-lo)/(hi-lo));let g='';
  for(let v=lo;v<=hi;v+=(hi-lo)/5)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee"/><text x="${m.l-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="#666">${n0(v)}</text>`;
  cats.forEach((c,i)=>g+=`<text x="${X(i)}" y="${H-m.b+18}" font-size="13" text-anchor="middle" fill="#333">${c}</text>`);
  if(cap)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(cap)}" y2="${Y(cap)}" stroke="#8C1D40" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  ser.forEach(x=>{g+=`<path d="${x.v.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' ')}" fill="none" stroke="${x.c}" stroke-width="${x.w||2.5}"/>`;x.v.forEach((v,i)=>g+=`<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="${x.c}"><title>${x.n} ${cats[i]}: ${n2(v)}</title></circle>`)});
  let lx=m.l;ser.concat(cap?[{n:'Capacity',c:'#8C1D40'}]:[]).forEach(x=>{g+=`<rect x="${lx}" y="${H-16}" width="18" height="5" fill="${x.c}"/><text x="${lx+24}" y="${H-10}" font-size="13">${x.n}</text>`;lx+=36+x.n.length*7.5});
  g+=axT(W,H,m,xt,yt);return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
function svgBars(cats,grp,cap,W=760,H=380,xt='month',yt='units produced per month (Xₜ)'){const m={l:66,r:16,t:16,b:84},all=grp.flatMap(x=>x.v).concat([cap]),lo=Math.floor(Math.min(...all)*.85/50)*50,hi=Math.ceil(Math.max(...all)*1.04/50)*50,n=cats.length,gw=(W-m.l-m.r)/n,bw=gw*.8/grp.length,Y=v=>m.t+(H-m.t-m.b)*(1-(v-lo)/(hi-lo));let g='';
  for(let v=lo;v<=hi;v+=(hi-lo)/5)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee"/><text x="${m.l-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="#666">${n0(v)}</text>`;
  cats.forEach((c,i)=>{g+=`<text x="${m.l+gw*(i+.5)}" y="${H-m.b+18}" font-size="13" text-anchor="middle">${c}</text>`;grp.forEach((x,j)=>{const xx=m.l+gw*i+gw*.1+bw*j;g+=`<rect x="${xx}" y="${Y(x.v[i])}" width="${bw-2}" height="${Y(lo)-Y(x.v[i])}" fill="${x.c}" rx="2"><title>${x.n} ${c}: ${n2(x.v[i])}</title></rect>`})});
  g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(cap)}" y2="${Y(cap)}" stroke="#8C1D40" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${W-m.r}" y="${Y(cap)-6}" font-size="12" text-anchor="end" fill="#8C1D40" font-weight="700">capacity ${n0(cap)}</text>`;
  let lx=m.l;grp.forEach(x=>{g+=`<rect x="${lx}" y="${H-20}" width="14" height="14" fill="${x.c}" rx="2"/><text x="${lx+20}" y="${H-9}" font-size="13">${x.n}</text>`;lx+=34+x.n.length*7.5});
  g+=axT(W,H,m,xt,yt);return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
function svgGap(rows,W=760){const H=104+rows.length*62,m={l:110,r:120,t:30},vals=rows.flatMap(r=>[0,r.lp,r.lp+r.sp]),mn=Math.min(...vals),mx=Math.max(...vals,1),X=v=>m.l+(W-m.l-m.r)*(v-mn)/(mx-mn||1);let g=`<text x="${m.l}" y="18" font-size="12" fill="#666">cost of the forecast error, from $0 (= the perfect plan)</text><line x1="${X(0)}" x2="${X(0)}" y1="${m.t}" y2="${H-20}" stroke="#18151a" stroke-width="2"/>`;
  rows.forEach((r,i)=>{const y=m.t+10+i*62;g+=`<text x="${m.l-10}" y="${y+22}" font-size="14" font-weight="700" text-anchor="end">${r.n}</text>`;
    g+=`<rect x="${X(Math.min(0,r.lp))}" y="${y}" width="${Math.abs(X(r.lp)-X(0))}" height="16" fill="#c25400" rx="3"><title>lost sales ${usd(r.lp)}</title></rect>`;
    g+=`<rect x="${X(Math.min(r.lp,r.lp+r.sp))}" y="${y+20}" width="${Math.max(1,Math.abs(X(r.lp+r.sp)-X(r.lp)))}" height="16" fill="${r.sp>=0?'#c25400':'#1f5fbf'}" opacity=".75" rx="3"><title>stock ${usd(r.sp)}</title></rect>`;
    g+=`<text x="${Math.max(X(r.lp),X(r.lp+r.sp))+8}" y="${y+24}" font-size="13" font-weight="700">${usd(r.lp+r.sp)}</text>`});
  for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4;g+=`<text x="${X(v)}" y="${H-40}" font-size="11" text-anchor="middle" fill="#666">${usd(v)}</text>`}g+=`<text x="${(m.l+W-m.r)/2}" y="${H-24}" font-size="13" font-weight="600" text-anchor="middle" fill="#5c5660">dollars below the perfect plan (cost of the forecast error)</text>`;
  g+=`<rect x="${m.l}" y="${H-16}" width="12" height="10" fill="#c25400"/><text x="${m.l+18}" y="${H-7}" font-size="12">lost sales vs perfect</text><rect x="${m.l+170}" y="${H-16}" width="12" height="10" fill="#1f5fbf" opacity=".75"/><text x="${m.l+188}" y="${H-7}" font-size="12">stock vs perfect (negative = stored less)</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
function svgCQ(A,h,Da,pts,W=760,H=380){const m={l:76,r:20,t:20,b:60},Qs=Math.sqrt(2*A*Da/h),C=q=>h*q/2+A*Da/q,q0=Qs*.7,q1=Qs*1.35,cs=[];for(let i=0;i<=80;i++){const q=q0+(q1-q0)*i/80;cs.push([q,C(q)])}
  const lo=C(Qs)*.998,hi=Math.max(...cs.map(c=>c[1])),X=q=>m.l+(W-m.l-m.r)*(q-q0)/(q1-q0),Y=v=>m.t+(H-m.t-m.b)*(1-(v-lo)/(hi-lo));let g='';
  for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4;g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee"/><text x="${m.l-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="#666">$${n0(v)}</text>`}
  for(let k=0;k<=4;k++){const q=q0+(q1-q0)*k/4;g+=`<text x="${X(q)}" y="${H-m.b+18}" font-size="12" text-anchor="middle" fill="#666">${n0(q)}</text>`}
  g+=axT(W,H,m,'lot size Q (units per order)','warehouse cost per month, C(Q) ($)');g+=`<path d="${cs.map((c,i)=>(i?'L':'M')+X(c[0])+' '+Y(c[1])).join(' ')}" fill="none" stroke="#18151a" stroke-width="2.5"/>`;
  g+=`<line x1="${X(Qs)}" x2="${X(Qs)}" y1="${Y(C(Qs))}" y2="${H-m.b}" stroke="#8C1D40" stroke-dasharray="5 4"/><line x1="${W-m.r-250}" x2="${W-m.r-238}" y1="${m.t+12+pts.length*22}" y2="${m.t+12+pts.length*22}" stroke="#8C1D40" stroke-width="2" stroke-dasharray="4 3"/><text x="${W-m.r-232}" y="${m.t+16+pts.length*22}" font-size="13" font-weight="700" fill="#8C1D40">Q* = ${n2(Qs)} · C(Q*) = $${n2(C(Qs))}</text>`;
  pts.forEach((p,i)=>{const y=Y(C(p.q));g+=`<circle cx="${X(p.q)}" cy="${y}" r="7" fill="${p.c}" stroke="#fff" stroke-width="2"><title>${p.n}: Q = ${n2(p.q)}</title></circle>`;g+=`<rect x="${W-m.r-262}" y="${m.t+6+i*22}" width="12" height="12" rx="6" fill="${p.c}"/><text x="${W-m.r-232}" y="${m.t+16+i*22}" font-size="13" font-weight="700" fill="#18151a">${p.n}: Q = ${n2(p.q)} · C(Q) = $${n2(C(p.q))}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
function svgLog(rows,W=760){const H=74+rows.length*70,m={l:110,r:150,t:24},lg=v=>Math.log10(Math.max(v,1e-7)),lo=-6,hi=2,X=v=>m.l+(W-m.l-m.r)*(lg(v)-lo)/(hi-lo);let g='';
  for(let e=lo;e<=hi;e++){g+=`<line x1="${X(10**e)}" x2="${X(10**e)}" y1="${m.t}" y2="${H-44}" stroke="#eee"/><text x="${X(10**e)}" y="${H-28}" font-size="11" text-anchor="middle" fill="#666">${e>=-2?(10**e)+'%':'10^'+e+'%'}</text>`}
  g+=`<text x="${(m.l+W-m.r)/2}" y="${H-4}" font-size="13" font-weight="600" text-anchor="middle" fill="#5c5660">cost of the forecast error as % of each decision's best case (log scale)</text>`;rows.forEach((r,i)=>{const y=m.t+i*70;g+=`<text x="${m.l-10}" y="${y+26}" font-size="14" font-weight="700" text-anchor="end">${r.n}</text><rect x="${m.l}" y="${y+4}" width="${Math.max(2,X(r.w)-m.l)}" height="18" fill="#9aa0ad" rx="3"/><text x="${X(r.w)+6}" y="${y+18}" font-size="12">warehouse ${r.w<0.01?r.w.toFixed(6):r.w.toFixed(4)}%</text><rect x="${m.l}" y="${y+28}" width="${Math.max(2,X(r.p)-m.l)}" height="18" fill="#c25400" rx="3"/><text x="${X(r.p)+6}" y="${y+42}" font-size="12">plan ${r.p.toFixed(2)}%</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}

function pctl(v,q){const a=v.slice().sort((x,y)=>x-y),pos=(a.length-1)*q,lo=Math.floor(pos),hi=Math.ceil(pos);return a[lo]+(a[hi]-a[lo])*(pos-lo)}
function backtest(k,H){const hist=MODES.replay.hist,n=hist.length,m0=(+(/^(\d{4})-(\d{1,2})/.exec(DATA.start)||[0,0,1])[2])-1,org=(m0+n-1)%12,errs=[];
  for(let end=36;end+H<=n;end++){if((m0+end-1)%12!==org)continue;const a=hist.slice(0,end),f=k==='DES'?des(a,.2,.2,H):tes(a,.2,.2,.2,12,H);for(let j=0;j<H;j++)errs.push((hist[end+j]-f[j])/f[j])}
  const q=S.p/(S.p+S.h);if(errs.length<6)return null;const pc=pctl(errs,q);return{errs,q,pc,b:Math.min(Math.max(Math.ceil(pc*100-1e-9),1),10)}}
function svgHist(bt,W=760,H=360){const e=bt.errs.map(v=>v*100),lo=Math.floor(Math.min(...e)),hi=Math.ceil(Math.max(...e,bt.b+1)),m={l:66,r:20,t:30,b:84},nb=hi-lo,g0=[],r0=[];
  for(let i=0;i<nb;i++){g0.push(e.filter(v=>v>=lo+i&&v<lo+i+1&&v<=bt.pc*100).length);r0.push(e.filter(v=>v>=lo+i&&v<lo+i+1&&v>bt.pc*100).length)}
  const ym=Math.max(...g0.map((v,i)=>v+r0[i]))+1,X=v=>m.l+(W-m.l-m.r)*(v-lo)/(hi-lo),Y=v=>m.t+(H-m.t-m.b)*(1-v/ym),bw=(W-m.l-m.r)/nb;let g='';
  for(let v=0;v<=ym;v+=Math.max(1,Math.ceil(ym/5)))g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eee"/><text x="${m.l-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="#666">${v}</text>`;
  for(let v=lo;v<=hi;v+=2)g+=`<text x="${X(v)}" y="${H-m.b+18}" font-size="12" text-anchor="middle" fill="#666">${v}%</text>`;
  g0.forEach((c,i)=>{const x=m.l+i*bw+1;if(c)g+=`<rect x="${x}" y="${Y(c)}" width="${bw-2}" height="${Y(0)-Y(c)}" fill="#3f9b5c"/>`;if(r0[i])g+=`<rect x="${x}" y="${Y(c+r0[i])}" width="${bw-2}" height="${Y(c)-Y(c+r0[i])}" fill="#c0392b"/>`;if(c+r0[i])g+=`<text x="${x+bw/2-1}" y="${Y(c+r0[i])-4}" font-size="11" text-anchor="middle">${c+r0[i]}</text>`});
  g+=`<line x1="${X(0)}" x2="${X(0)}" y1="${m.t}" y2="${Y(0)}" stroke="#999"/><line x1="${X(bt.pc*100)}" x2="${X(bt.pc*100)}" y1="${m.t-14}" y2="${Y(0)}" stroke="#18151a" stroke-width="3"/><text x="${X(bt.pc*100)+6}" y="${m.t-4}" font-size="13" font-weight="700">${(bt.q*100).toFixed(1)}th percentile = ${(bt.pc*100).toFixed(2)}%</text>`;
  g+=`<line x1="${X(bt.b)}" x2="${X(bt.b)}" y1="${m.t+8}" y2="${Y(0)}" stroke="#8C1D40" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${X(bt.b)+6}" y="${m.t+22}" font-size="13" font-weight="700" fill="#8C1D40">b = ${bt.b}%</text>`;
  const ng=e.filter(v=>v<=bt.pc*100).length;g+=`<rect x="${m.l}" y="${H-22}" width="12" height="12" fill="#3f9b5c"/><text x="${m.l+18}" y="${H-12}" font-size="13">covered by planning ${(bt.pc*100).toFixed(2)}% high (${ng} of ${e.length})</text><rect x="${m.l+380}" y="${H-22}" width="12" height="12" fill="#c0392b"/><text x="${m.l+398}" y="${H-12}" font-size="13">still short (${e.length-ng})</text>`;
  g+=axT(W,H,m,'forecast error (A − f) ÷ f · right of 0 = demand above the forecast','number of months');return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`}
function renderProj(){const R=compute({...S,buf:0}),M=R.M,mo=M.months,ks=Object.keys(R.pols),s=S,A=R.A,cap=s.cap,best=R.best,bestX=R.bestX;
  const low=ks.reduce((a,b)=>R.pols[a].sc.mape<=R.pols[b].sc.mape?a:b),top=ks.reduce((a,b)=>R.pols[a].ev.profit>=R.pols[b].ev.profit?a:b),rep=s.mode==='replay';
  // step 1
  $('p1-take').textContent=rep?`${low} has the lowest MAPE (${R.pols[low].sc.mape.toFixed(2)}%).`:`Planning ahead: the "actual" demand is the TES forecast with the demand levers applied.`;
  $('p1-chart').innerHTML=svgLine(mo,[{n:rep?'Actual Aₜ':'Assumed demand',v:A,c:'#18151a',w:3.5}].concat(ks.map((k,i)=>({n:k,v:R.pols[k].f,c:mcol(k,i)}))),cap);
  const un=k=>R.pols[k].f.reduce((a,v,i)=>a+Math.max(0,A[i]-v),0),ov=k=>R.pols[k].f.reduce((a,v,i)=>a+Math.max(0,v-A[i]),0);
  $('p1-tab').innerHTML=tbl(['Month',rep?'Actual Aₜ':'Demand'].concat(ks),mo.map((m,i)=>[m,n2(A[i])].concat(ks.map(k=>n2(R.pols[k].f[i])))).concat([['MAD',''].concat(ks.map(k=>n2(R.pols[k].sc.mad))),['MAPE',''].concat(ks.map(k=>R.pols[k].sc.mape.toFixed(2)+'%')),['Units under',''].concat(ks.map(k=>n2(un(k)))),['Units over',''].concat(ks.map(k=>n2(ov(k))))]),{rc:i=>i>=mo.length?'best':'',cc:(i,j)=>i===mo.length+1&&ks[j-2]===low?'hi':''});
  // step 2
  const grp=ks.map((k,i)=>({n:k,v:R.pols[k].X,c:mcol(k,i)})).concat([{n:'Best (d = A)',v:bestX,c:'#8C1D40'}]);
  $('p2-chart').innerHTML=svgBars(mo,grp,cap);
  $('p2-take').textContent=`A unit built early costs $${s.h} a month and saves a $${s.p} sale, so building ahead pays for up to ${(s.p/s.h).toFixed(1)} months. Months planned above capacity are built in the latest earlier months with spare room.`;
  $('p2-tab').innerHTML=tbl(['Production Xₜ'].concat(mo),grp.map(g=>[g.n].concat(g.v.map(n2))),{rc:i=>i===grp.length-1?'best':''});
  const desc=(f,X)=>{const ab=[],ah=[];let t=0;f.forEach((v,i)=>{if(v-X[i]>0.005)ab.push(`${mo[i]} ${n2(v-X[i])}`);if(X[i]-v>0.005){ah.push(`${mo[i]} ${n2(X[i]-v)}`);t+=X[i]-v}});return[ab.join(' + ')||'never above C',ah.join(' + ')||'–',n2(t)]};
  $('p2-tab2').innerHTML=tbl(['Plan','Above C (not made in its month)','Built ahead','Total'],ks.map(k=>[k].concat(desc(R.pols[k].f,R.pols[k].X))).concat([['Best (d = A)'].concat(desc(A,bestX))]),{rc:i=>i===ks.length?'best':''});
  // step 3
  $('p3-take').textContent=rep?(low===top?`Yes: ${low} has the lowest MAPE and its plan earns the most (${usd2(R.pols[top].ev.profit)}).`:`No: ${low} has the lowest MAPE, but the ${top} plan earns the most (${usd2(R.pols[top].ev.profit)} vs ${usd2(R.pols[low].ev.profit)}).`):`Highest profit: ${top} (${usd2(R.pols[top].ev.profit)}).`;
  $('p3-tab').innerHTML=tbl(['Metric'].concat(ks,['Best (d = A)']),[['Total sales (units)'].concat(ks.map(k=>n2(R.pols[k].ev.sold)),[n2(best.sold)]),['Lost sales (units)'].concat(ks.map(k=>n2(R.pols[k].ev.lost)),[n2(best.lost)]),['Σ month-end inventories'].concat(ks.map(k=>n2(R.pols[k].ev.held)),[n2(best.held)]),['Profit with actual demand'].concat(ks.map(k=>usd2(R.pols[k].ev.profit)),[usd2(best.profit)]),['Cost of the forecast error'].concat(ks.map(k=>usd2(R.pols[k].gap)),['$0.00'])],{cc:(i,j)=>j>0&&j<=ks.length&&i>=3&&ks[j-1]===top?'hi':''});
  $('p3-chart').innerHTML=svgGap(ks.map(k=>({n:k,lp:s.p*(R.pols[k].ev.lost-best.lost),sp:s.h*(R.pols[k].ev.held-best.held)})));
  if(low!==top){const a=R.pols[top].ev,b=R.pols[low].ev;$('p3-why').innerHTML=`<p><b>Why ${top} beats ${low}:</b> it loses ${n2(b.lost-a.lost)} fewer units (+${usd2(s.p*(b.lost-a.lost))}) and stores ${n2(a.held-b.held)} more unit-months (−${usd2(s.h*(a.held-b.held))}): net ${usd2(a.profit-b.profit)}.</p><p>MAPE weighs a unit short and a unit extra the same, but a unit short costs $${s.p} and a unit extra $${s.h} a month. ${low} is ${n2(un(low))} units under and ${n2(ov(low))} over; ${top} is ${n2(un(top))} under and ${n2(ov(top))} over.</p>`}else $('p3-why').innerHTML=`<p>The most accurate forecast also gives the most profitable plan under these conditions.</p>`;
  // step 4
  const k4=low,BT=rep&&(k4==='DES'||k4==='TES')?backtest(k4,R.H):null,pb=s.buf||(BT?BT.b:5),R4=compute({...S,buf:pb,pol:k4}),P4=R4.pols[k4],P0=R.pols[k4];
  $('p4-take').textContent=`Planning ${k4} ${pb}% higher changes the cost of its forecast error from ${usd2(P0.gap)} to ${usd2(P4.gap)}.`;
  $('p4-tab').innerHTML=tbl(['Plan','Profit with actual demand','Best possible profit','Cost of the forecast error'],[[`${k4} (original)`,usd2(P0.ev.profit),usd2(best.profit),usd2(P0.gap)],[`${k4}, dₜ = ${(1+pb/100).toFixed(2)}·fₜ`,usd2(P4.ev.profit),usd2(R4.best.profit),usd2(P4.gap)]],{rc:i=>i?'best':''})+tbl(['Production Xₜ'].concat(mo),[[k4].concat(P0.X.map(n2)),[`${k4} + ${pb}%`].concat(P4.X.map(n2))]);
  $('p4-hist').innerHTML=BT?`<h3 class="ph">Where b comes from: ${BT.errs.length} ${k4} backtest errors</h3>`+svgHist(BT)+`<p class="note">Each error is (A − f) ÷ f for one month, from every earlier forecast made at the same point of the year, using the history only. Planning ${(BT.pc*100).toFixed(2)}% high covers demand in ${(BT.q*100).toFixed(1)}% of those months: the point where a $${s.p} shortage and a $${s.h} surplus balance.</p>`:'';
  $('p4-why').innerHTML=`<p><b>Why:</b> a unit short costs $${s.p}, a unit extra $${s.h} a month, and ${k4} was ${n2(un(k4))} units under demand. ${s.buf?`Buffer from the lever: ${pb}%.`:BT?`Buffer from the history: the critical fractile q = p ÷ (p + h) = ${s.p} ÷ ${s.p+s.h} = ${BT.q.toFixed(3)}; the ${(BT.q*100).toFixed(1)}th percentile of ${BT.errs.length} past ${k4} errors is ${(BT.pc*100).toFixed(2)}%, rounded up to b = ${BT.b}% (chart below). Move the safety buffer lever to try another value.`:'Buffer 5% (no backtest for this forecast). Move the safety buffer lever to try another value.'}</p><p><b>In dollars:</b> sales ${n2(P4.ev.sold-P0.ev.sold)} units × $${s.p} = ${usd2(s.p*(P4.ev.sold-P0.ev.sold))}; storage ${n2(P4.ev.held-P0.ev.held)} unit-months × $${s.h} = −${usd2(s.h*(P4.ev.held-P0.ev.held))}; best possible profit unchanged.</p>`;
  // open question
  const Ah=s.A,hh=s.h,n=A.length,Da=R.sumA/n,Qs=Math.sqrt(2*Ah*Da/hh),Cq=q=>hh*q/2+Ah*Da/q,oq=ks.map((k,i)=>{const Df=R.pols[k].f.reduce((a,v)=>a+v,0)/n,Q=Math.sqrt(2*Ah*Df/hh),cw=n*(Cq(Q)-Cq(Qs));return{k,i,Df,Q,CQ:Cq(Q),chk:.5*(Q/Qs+Qs/Q),cw,pw:100*cw/(n*Cq(Qs)),pp:100*R.pols[k].gap/best.profit}});
  const f4=v=>v.toLocaleString('en-US',{minimumFractionDigits:4,maximumFractionDigits:4}),fd=v=>v>=0.01?'$'+f4(v):'$'+v.toFixed(6),fp=v=>v>=0.01?f4(v)+'%':v.toFixed(6)+'%';
  $('p5-take').textContent=`The same forecast errors cost the warehouse ${fd(Math.min(...oq.map(o=>o.cw)))}–${fd(Math.max(...oq.map(o=>o.cw)))}, but the production plan ${usd2(Math.min(...oq.map(o=>R.pols[o.k].gap)))}–${usd2(Math.max(...oq.map(o=>R.pols[o.k].gap)))}.`;
  $('p5-a').innerHTML=tbl(['','D (mean of the '+n+' months)','Q = √(2·A·D ÷ h)'],oq.map(o=>[o.k+' (D_f)',f4(o.Df),f4(o.Q)]).concat([['Actual (Dₐ → Q*)',f4(Da),f4(Qs)]]),{rc:i=>i===oq.length?'best':''})+`<p class="note">A = $${n0(Ah)} per order (lever in the warehouse card), h = $${hh} per unit-month.</p>`;
  $('p5-b').innerHTML=tbl(['','C(Q) = hQ/2 + A·Dₐ/Q','Check ½(Q/Q* + Q*/Q)',`Cost_W = ${n}·[C(Q) − C(Q*)]`],oq.map(o=>[o.k,f4(o.CQ),o.chk.toFixed(8),fd(o.cw)]).concat([['Q*',f4(Cq(Qs)),'1','$0']]),{rc:i=>i===oq.length?'best':''});
  $('p5-curve').innerHTML=svgCQ(Ah,hh,Da,oq.map(o=>({n:o.k,q:o.Q,c:mcol(o.k,o.i)})));
  $('p5-c').innerHTML=tbl(['','Warehouse Cost_W',`%W of ${n}·C(Q*)`,'Plan cost of error',`%P of ${usd(best.profit)}`,'%P ÷ %W'],oq.map(o=>[o.k,fd(o.cw),fp(o.pw),usd2(R.pols[o.k].gap),o.pp.toFixed(4)+'%',o.pw>1e-12?n0(o.pp/o.pw)+'×':'–']));
  $('p5-log').innerHTML=svgLog(oq.map(o=>({n:o.k,w:o.pw,p:o.pp})));
  const worst=oq.reduce((a,b)=>a.pp>=b.pp?a:b),kk=1+worst.pp/100,r=kk+Math.sqrt(kk*kk-1);
  $('p5-d').innerHTML=`<p><b>(d) Why the same errors cost so differently.</b> The warehouse only sees the ${n}-month average, so errors of opposite sign cancel; Q grows with √D, so an error in the mean is halved in Q; and C(Q) is flat near Q*: C(Q)/C(Q*) − 1 ≈ ½(Q/Q* − 1)². The plan feels every month: a month planned short is a lost $${s.p} sale that capacity cannot recover later.</p><p><b>Our own calculation:</b> for the warehouse to lose the ${worst.k} plan's ${worst.pp.toFixed(2)}%, ½(r + 1/r) = ${kk.toFixed(6)} ⇒ r = Q/Q* = ${r.toFixed(3)} or ${(1/r).toFixed(3)} ⇒ D_f/Dₐ = r² = <b>${(r*r).toFixed(2)}</b> or <b>${(1/(r*r)).toFixed(2)}</b>. The real mean error of ${worst.k} is ${((worst.Df/Da-1)*100).toFixed(2)}%.</p>`;
}
function setView(v,fromHash){VIEW=v;if(!fromHash){try{history.replaceState(null,'',v==='proj'?'#compare':'#board')}catch(e){location.hash=v==='proj'?'compare':'board'}}window.scrollTo(0,0);document.title=v==='proj'?'Compare all models · Production control room':'Production control room';$('view-board').hidden=v!=='board';$('view-proj').hidden=v!=='proj';$('v-board').classList.toggle('on',v==='board');$('v-proj').classList.toggle('on',v==='proj');if(v==='proj')renderProj();else if(LAST)drawChart(LAST)}
$('v-board').onclick=()=>setView('board');$('v-proj').onclick=()=>setView('proj');
window.addEventListener('hashchange',()=>setView(location.hash==='#compare'?'proj':'board',true));
// ---------- step strip
const STEPCARDS={1:['card-league'],2:['card-board'],3:['kpis','card-bridge','card-ledger'],4:['lev-buf','card-brief'],5:['card-wh']};
document.querySelectorAll('.steps button').forEach(b=>b.onclick=()=>{const ids=VIEW==='proj'?['p'+b.dataset.go]:STEPCARDS[b.dataset.go];const el=$(ids[0]);el.scrollIntoView({behavior:'smooth',block:'center'});ids.forEach(id=>{const e=$(id);e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash')})});
// ---------- data upload
const parseCSV=t=>{const L=t.replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean),sep=L[0].includes(';')&&!L[0].includes(',')?';':',',hd=L[0].toLowerCase().split(sep).map(x=>x.replace(/"/g,'').trim());
  let di=hd.indexOf('demand'),mi=hd.indexOf('month'),st=1;if(di<0){const f=L[0].split(sep);if(isNaN(parseFloat(f[f.length-1])))throw new Error('No "demand" column found.');st=0;di=f.length-1;mi=f.length>1?0:-1}
  const D=[],M=[];for(let k=st;k<L.length;k++){const c=L[k].split(sep).map(x=>x.replace(/"/g,'').trim()),v=parseFloat(c[di]);if(!isFinite(v)||v<=0)throw new Error('Row '+(k+1)+' has no positive demand.');D.push(v);M.push(mi>=0?c[mi]:'')}
  return{D,start:/^\d{4}-\d{1,2}/.test(M[0])?M[0]:'2000-01'}};
const parseFC=t=>{const L=t.replace(/\r/g,'').trim().split('\n'),hd=L[0].split(',').map(x=>x.replace(/"/g,'').trim());const out={};
  if(hd.every(x=>isNaN(parseFloat(x)))){hd.forEach((h,j)=>{const lh=h.toLowerCase();if(lh==='month'||lh==='date'||lh==='period'||lh==='')return;let nm=h.replace(/_?forecast$/i,'').replace(/_/g,' ').trim()||'Model';if(/^network$/i.test(nm))nm='Network';if(nm==='DES'||nm==='TES')nm+=' (yours)';out[nm.slice(0,18)]=L.slice(1).map(l=>parseFloat(l.split(',')[j])).filter(isFinite)})}
  else out.Model=L.map(l=>parseFloat(l.split(',').pop())).filter(isFinite);return out};
const parseNet=t=>{const L=t.replace(/\r/g,'').trim().split('\n'),hd=L[0].toLowerCase().split(',');let c=hd.findIndex(x=>x.includes('forecast'));const st=c>=0?1:0;if(c<0)c=hd.length-1;return L.slice(st).map(l=>parseFloat(l.split(',')[c])).filter(isFinite)};
const readF=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result));fr.readAsText(f)});
const openM=id=>$(id).classList.add('on'),closeM=m=>{m.classList.remove('on');const v=m.querySelector('video');if(v)v.pause()};
document.querySelectorAll('.modal').forEach(m=>{m.onclick=e=>{if(e.target===m||e.target.hasAttribute('data-close'))closeM(m)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal.on').forEach(closeM)});
$('b-data').onclick=()=>openM('mod-data');$('f-h').oninput=()=>$('o-fh').textContent=$('f-h').value;
$('f-go').onclick=async()=>{const f=$('f-dem').files[0];if(!f){$('f-msg').textContent='Choose a demand file first.';return}
  try{const d=parseCSV(await readF(f)),H=+$('f-h').value;if(d.D.length<36+H)throw new Error(`Need at least ${36+H} months; the file has ${d.D.length}.`);
    let FC=null;const nf=$('f-net').files[0];if(nf){FC=parseFC(await readF(nf));const bad=Object.keys(FC).filter(k=>FC[k].length<H);bad.forEach(k=>delete FC[k]);if(bad.length)$('f-msg').textContent=`${bad.join(', ')}: fewer than ${H} values, left out.`}
    build({name:esc(f.name),D:d.D,NET:null,FC,start:d.start,H});sync();render();closeM($('mod-data'));setTimeout(runXp,50);}
  catch(err){$('f-msg').textContent=err.message}};
$('f-ex').onclick=()=>{build(EX);sync();render();closeM($('mod-data'));setTimeout(runXp,50)};
$('f-ex2').onclick=()=>{build(EX2);sync();render();closeM($('mod-data'));setTimeout(runXp,50)};
// ---------- video
$('b-video').onclick=()=>{openM('mod-video');};
document.querySelectorAll('#mod-video .vtabs button').forEach(b=>b.onclick=()=>{const v=$('vid');v.pause();v.poster=b.dataset.p;v.querySelector('source').src=b.dataset.v;v.load();document.querySelectorAll('#mod-video .vtabs button').forEach(x=>x.classList.toggle('on',x===b));$('vid-note').textContent=b.dataset.v==='part1.mp4'?'Notation, Steps 1–4 and the open question (a)–(d): each with its symbols, the formula, then the numbers.':'The gauges and their formulas, the board and briefing, drifts, the scenario explorer, the compare page and loading your own data.'});
// ---------- guide
const TOUR=[
  ['kpis','Six numbers the board reads first','Profit, share of customers served, sales lost, storage cost, capacity used and the gap to a perfect plan. Each one shows the change against the baseline: blue is better, orange is worse. This is Step 3, Evaluate.'],
  ['card-board','The production board','Step 2, Plan. Grey bars are what we make for the month, gold is built early and stored for the peak, the black line is what customers wanted, the dashed red line is capacity and red marks lost sales.'],
  ['card-brief','Briefing for the board','The same numbers in plain sentences, rewritten every time you move a lever. It ends with the best single move (Step 4).'],
  ['pol','Step 1 · Choose how we forecast','DES follows the trend, TES adds the seasons, the network learns from the last 12 months. Click one and the whole room re-plans.'],
  ['lev-buf','Step 4 · The safety buffer','Plan a little above the forecast. A lost sale costs $40 and a stored unit $5 a month, so a small buffer usually pays.'],
  ['card-scen','What if · Scenarios','One click sets a situation: a peak surge, a recession, a breakdown, a price war. Use it to answer "what would change if…".'],
  ['card-mkt','What if · The market and the plant','Move demand up or down, add a peak surge or a breakdown in one month.'],
  ['card-league','Most accurate vs most profitable','Step 1 ranks forecasts by MAPE, Step 3 ranks plans by profit. They do not always agree: that is the key finding of the project.'],
  ['card-bridge','Where the money went','From the perfect plan to our profit: what lost sales took and what stock cost.'],
  ['card-tor','Which assumption matters most','Each lever moved on its own; the longest bar is the assumption to watch.'],
  ['card-wh','Open question · The warehouse','The same forecast in an EOQ warehouse costs cents, not thousands. The text explains why.'],
  ['b-data','Load your own data','Upload a month,demand CSV (and the network forecast if you have one). Everything recalculates in your browser.']];
let TI=-1;
function tour(i){document.querySelectorAll('.spot').forEach(e=>e.classList.remove('spot'));if(i<0||i>=TOUR.length){$('tour').hidden=true;TI=-1;return}
  TI=i;const [id,h,p]=TOUR[i],el=$(id);el.classList.add('spot');el.scrollIntoView({behavior:'smooth',block:'center'});
  $('t-h').textContent=h;$('t-p').textContent=p;$('t-n').textContent=`${i+1} of ${TOUR.length}`;$('t-b').disabled=i===0;$('t-f').textContent=i===TOUR.length-1?'Finish':'Next';$('tour').hidden=false}
$('b-guide').onclick=()=>tour(0);$('t-f').onclick=()=>tour(TI+1);$('t-b').onclick=()=>tour(TI-1);$('t-x').onclick=()=>tour(-1);
document.addEventListener('keydown',e=>{if(TI<0)return;if(e.key==='ArrowRight')tour(TI+1);if(e.key==='ArrowLeft')tour(TI-1);if(e.key==='Escape')tour(-1)});
// ---------- boot
build(EX);sync();render();setTimeout(runXp,300);
const ro=new ResizeObserver(()=>LAST&&drawChart(LAST));ro.observe($('fig'));
if(location.hash==='#guide')setTimeout(()=>tour(0),400);if(location.hash==='#compare')setView('proj',true);
}
