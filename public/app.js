let sites=[];
const fmt=h=>String(h).padStart(2,'0')+':00',pct=p=>Math.round(p*100)+'%',color=p=>Math.round(p*100)>=70?'#35ebbb':Math.round(p*100)>=40?'#ed9c24':'#eb5866';
for(let h=0;h<24;h++)hour.add(new Option(fmt(h),h));hour.value=18;
function mapMode(on){google.hidden=!on;legend.hidden=on;gm.className=on?'':'off';overview.className=on?'off':'';if(on){let url='https://maps.google.com/maps?q='+encodeURIComponent(sites[+place.value][0]+', Baku, Azerbaijan')+'&z=16&output=embed';if(google.src!==url)google.src=url}}
gm.onclick=()=>mapMode(true);overview.onclick=()=>mapMode(false);
let seq=0;
async function render(){
const id=++seq,i=+place.value,h=+hour.value,[n,x,y,c]=sites[i];
run.textContent="Simulating…";
try{
const res=await fetch('/api/forecast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({i,h,day:day.selectedIndex,traffic:traffic.selectedIndex,weather:weather.selectedIndex,eventType:eventType.selectedIndex})});
if(!res.ok)throw Error();
const {w,f,m,hourly,locations,bins,probability:p}=await res.json();
if(id!==seq)return;
run.textContent="↻  Run 10,000 trials";
const chance=(j,t)=>j===i?hourly[t]:locations[j];
distribution.innerHTML=bins.map((count,j)=>'<div class="bin"><span>'+['Full','1–5','6–15','16–30','31+'][j]+'</span><div><div style="width:'+count/100+'%"></div></div><span>'+(count/100).toFixed(1)+'%</span></div>').join('');
prob.textContent=pct(p);ring.style.background='conic-gradient('+color(p)+' '+p*360+'deg,#21344b 0)';nameBox.textContent=n;timeBox.textContent=fmt(h);free.textContent=(f/10000).toFixed(1)+' / '+c;wins.textContent=w.toLocaleString('en-US');params.textContent='Mean demand: '+(m*c).toFixed(1)+' cars. Standard deviation: '+(.12*c).toFixed(1)+'.';
directions.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(n+', Baku, Azerbaijan');
pins.replaceChildren();let best=-1,alt='';
sites.forEach(([title,x,y],j)=>{let v=chance(j,h),b=document.createElement('button');if(j!==i&&v>best){best=v;alt=title}b.title=title+' '+pct(v);b.style.left=x+'%';b.style.top=y+'%';b.className=j===i?'active':'';b.innerHTML='<em style="background:'+color(v)+'"></em>'+pct(v);b.onclick=()=>{place.value=j;render()};pins.append(b)});
compare.textContent='Best alternative · '+alt+' ('+pct(best)+' model estimate)';
bars.replaceChildren();for(let j=0;j<24;j++){let b=document.createElement('button'),v=chance(i,j);b.style.height=Math.max(4,v*100)+'%';if(j===h)b.style.background='#42ebd2';b.title=fmt(j)+' · '+pct(v);if(j%2===0)b.innerHTML='<span>'+fmt(j).slice(0,2)+'</span>';b.onclick=()=>{hour.value=j;render()};bars.append(b)}
tip.textContent=fmt(h)+' · Model '+pct(chance(i,h))+' · Simulation '+(100*p).toFixed(2)+'% · Markers show model estimates. Trials vary slightly each run.';mapMode(!google.hidden)
ranking.replaceChildren();
locations.map((v,j)=>({v,j})).sort((a,b)=>b.v-a.v).forEach(({v,j})=>{
let btn=document.createElement("button");btn.innerHTML=sites[j][0]+'<span style="color:'+color(v)+'">'+pct(v)+'</span>';btn.onclick=()=>{place.value=j;render()};ranking.append(btn)
});
}catch(err){if(id===seq)run.textContent="Forecast unavailable · Retry"}
}

filters.onchange=render;run.onclick=render;
fetch('/api/locations').then(r=>r.json()).then(data=>{sites=data;sites.forEach(([n],i)=>place.add(new Option(n,i)));render()}).catch(()=>run.textContent='Start the Node server and reload');
