const sites=[['28 Mall',48,40,300,.94],['Ganjlik Mall',54,15,500,.89],['Port Baku Mall',85,33,240,.85],['Deniz Mall',32,87,420,.92],['Fountains Square',25,61,90,1.06],['Baku Boulevard',48,65,120,.98],['Nizami Street',30,43,80,1.02],['Crescent Mall',68,47,350,.9]];
function forecast({i,h,day,traffic,weather,eventType}){
if(![i,h,day,traffic,weather,eventType].every((v,k)=>Number.isInteger(v)&&v>=0&&v<[sites.length,24,2,3,3,3][k]))throw Error("Invalid scenario");
function mean(i,h){return sites[i][4]+[ -.29,-.34,-.4,-.44,-.45,-.43,-.36,-.25,-.14,-.1,-.13,-.12,-.06,-.03,-.07,-.1,-.09,-.05,0,.04,.03,-.02,-.1,-.19][h]+day*.055+(traffic-1)*.09+weather*.04+eventType*.08}
function chance(i,h){let z=(1-.5/sites[i][3]-mean(i,h))/.12,t=1/(1+.2316419*Math.abs(z)),q=.39894228*Math.exp(-z*z/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>=0?1-q:q}
const capacity=sites[i][3],m=mean(i,h), hourly=Array.from({length:24},(_,j)=>chance(i,j)),locations=sites.map((_,j)=>chance(j,h));
let w=0,f=0;const bins=[0,0,0,0,0],trace=[];
for(let k=1;k<=10000;k++){
const z=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
const free=Math.max(0,capacity-Math.max(0,Math.round(capacity*(m+.12*z))));
w+=Number(free>0);f+=free;bins[free===0?0:free<=5?1:free<=15?2:free<=30?3:4]++;
if(k%100===0)trace.push(w/k);
}
return {w,f,m,hourly,locations,bins,trace,probability:w/10000,expectedSpaces:f/10000,capacity,trials:10000};
}
module.exports={sites,forecast};
