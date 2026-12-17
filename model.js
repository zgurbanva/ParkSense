const sites=[['28 Mall',48,40,300,.94],['Ganjlik Mall',54,15,500,.89],['Port Baku Mall',85,33,240,.85],['Deniz Mall',32,87,420,.92],['Fountains Square',25,61,90,1.06],['Baku Boulevard',48,65,120,.98],['Nizami Street',30,43,80,1.02],['Crescent Mall',68,47,350,.9]];
const trialCount=10000;
const horizonMinutes=[15,30,60];
function wilsonInterval(successes,total){
const z=1.96,z2=z*z,p=successes/total,denominator=1+z2/total;
const center=(p+z2/(2*total))/denominator;
const margin=z*Math.sqrt((p*(1-p)+z2/(4*total))/total)/denominator;
return {lower:successes===0?0:Math.max(0,center-margin),upper:successes===total?1:Math.min(1,center+margin)};
}
function normalSample(){return Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random())}
function forecast({i,h,day,traffic,weather,eventType}){
if(![i,h,day,traffic,weather,eventType].every((v,k)=>Number.isInteger(v)&&v>=0&&v<[sites.length,24,2,3,3,3][k]))throw Error("Invalid scenario");
function mean(i,h){return sites[i][4]+[ -.29,-.34,-.4,-.44,-.45,-.43,-.36,-.25,-.14,-.1,-.13,-.12,-.06,-.03,-.07,-.1,-.09,-.05,0,.04,.03,-.02,-.1,-.19][h]+day*.055+(traffic-1)*.09+weather*.04+eventType*.08}
function chance(i,h){let z=(1-.5/sites[i][3]-mean(i,h))/.12,t=1/(1+.2316419*Math.abs(z)),q=.39894228*Math.exp(-z*z/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>=0?1-q:q}
function futureMean(minutes){
const time=h+minutes/60,lower=Math.floor(time),fraction=time-lower;
return mean(i,lower%24)+(mean(i,(lower+1)%24)-mean(i,lower%24))*fraction;
}
const capacity=sites[i][3],m=mean(i,h), hourly=Array.from({length:24},(_,j)=>chance(i,j)),locations=sites.map((_,j)=>chance(j,h));
let w=0,f=0;const bins=[0,0,0,0,0],trace=[];
const horizonStats=horizonMinutes.map(minutes=>({minutes,mean:futureMean(minutes),wins:0,freeSpaces:0}));
for(let k=1;k<=trialCount;k++){
const z=normalSample();
const free=Math.max(0,capacity-Math.max(0,Math.round(capacity*(m+.12*z))));
w+=Number(free>0);f+=free;bins[free===0?0:free<=5?1:free<=15?2:free<=30?3:4]++;
for(const horizon of horizonStats){
const futureFree=Math.max(0,capacity-Math.max(0,Math.round(capacity*(horizon.mean+.12*z))));
horizon.wins+=Number(futureFree>0);horizon.freeSpaces+=futureFree;
}
if(k%100===0)trace.push(w/k);
}
const probability=w/trialCount;
const horizons=horizonStats.map(({minutes,wins,freeSpaces})=>{
const probabilityAvailable=wins/trialCount;
return {minutes,probabilityAvailable,probabilityFull:1-probabilityAvailable,expectedOccupancyRate:1-freeSpaces/(trialCount*capacity),availabilityInterval95:wilsonInterval(wins,trialCount),trials:trialCount};
});
return {w,f,m,hourly,locations,bins,trace,probability,probabilityFull:1-probability,expectedSpaces:f/trialCount,expectedOccupancyRate:1-f/(trialCount*capacity),availabilityInterval95:wilsonInterval(w,trialCount),capacity,trials:trialCount,dataStatus:'simulated',modelStatus:'simulated_baseline',isLive:false,horizons};
}
module.exports={sites,forecast};
