const dayNames=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const weatherTypes=['sunny','cloudy','rainy','heavy_rain','snowy'];
const eventTypes=['none','football','concert','public_event'];
const weatherLabels={sunny:'Sunny',cloudy:'Cloudy',rainy:'Rainy',heavy_rain:'Heavy rain',snowy:'Snow'};
const eventWeights={none:0,football:.68,concert:.5,public_event:.38};

class CongestionInputError extends Error{}
function invalid(message){throw new CongestionInputError(message)}
function boundedNumber(value,name,min,max,optional=false){
if(optional&&(value===undefined||value===null||value===''))return null;
if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)invalid(`Invalid ${name}`);
return value;
}
function validDate(value){
if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))invalid('Invalid date');
const parsed=new Date(`${value}T12:00:00Z`);
if(Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)invalid('Invalid date');
return value;
}
function validateCondition(condition,name='weather condition'){
if(!condition||typeof condition!=='object'||Array.isArray(condition))invalid(`Invalid ${name}`);
if(!weatherTypes.includes(condition.weather))invalid(`Invalid ${name}`);
return {
temperatureC:boundedNumber(condition.temperatureC,'temperature',-50,60),
weather:condition.weather,
rainfallMm:boundedNumber(condition.rainfallMm,'rainfall',0,500,true),
windSpeedKph:boundedNumber(condition.windSpeedKph,'wind speed',0,300,true)
};
}
function normalizeInput(value){
if(!value||typeof value!=='object'||Array.isArray(value))invalid('Invalid congestion scenario');
const date=validDate(value.date);
if(typeof value.location!=='string'||!value.location.trim()||value.location.length>160)invalid('Invalid location');
if(typeof value.fullDay!=='boolean')invalid('Invalid analysis mode');
let time=null;
if(!value.fullDay){
if(typeof value.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(value.time))invalid('Invalid time');
time=value.time;
}
const condition=validateCondition(value,'scenario');
if(!eventTypes.includes(value.eventType))invalid('Invalid event type');
const eventDistanceKm=boundedNumber(value.eventDistanceKm,'event distance',0,200,true);
const latitude=boundedNumber(value.latitude,'latitude',-90,90,true);
const longitude=boundedNumber(value.longitude,'longitude',-180,180,true);
if((latitude===null)!==(longitude===null))invalid('Latitude and longitude must be provided together');
if(value.hourlyWeather!==undefined&&!Array.isArray(value.hourlyWeather))invalid('Invalid hourly weather');
const hourlyWeather=(value.hourlyWeather||[]).map((item,index)=>{
if(!item||!Number.isInteger(item.hour)||item.hour<0||item.hour>23)invalid(`Invalid hourly weather entry ${index+1}`);
return {hour:item.hour,...validateCondition(item,`hourly weather entry ${index+1}`)};
});
if(new Set(hourlyWeather.map(item=>item.hour)).size!==hourlyWeather.length)invalid('Duplicate hourly weather hours');
return {date,location:value.location.trim(),fullDay:value.fullDay,time,...condition,eventType:value.eventType,eventDistanceKm,latitude,longitude,hourlyWeather};
}
function logistic(value){return 1/(1+Math.exp(-value))}
function weatherEffect(weather,isRush,weekend){
if(weather==='sunny')return 0;
if(weather==='cloudy')return .025;
if(weather==='rainy')return weekend?-.08:isRush?.23:.045;
if(weather==='heavy_rain')return weekend?-.04:isRush?.42:.13;
return weekend?.02:isRush?.31:.16;
}
function evaluateAt(input,hour,dayType='actual',conditionOverride=null){
const actualWeekday=new Date(`${input.date}T12:00:00Z`).getUTCDay();
const weekend=dayType==='weekend'||(dayType==='actual'&&(actualWeekday===0||actualWeekday===6));
const condition=conditionOverride||input.hourlyWeather.find(item=>item.hour===hour)||input;
const isRush=!weekend&&((hour>=7&&hour<=9)||(hour>=16&&hour<=18));
const hourContext=hour>=0&&hour<=5?-.22:hour>=11&&hour<=15?.08:hour>=19&&hour<=21?.1:0;
const temperatureOffset=condition.temperatureC-18;
const temperatureEffect=Math.min(.38,(temperatureOffset/20)**2*.36);
const rainfall=condition.rainfallMm??0;
const rainMultiplier=weekend?-.075:isRush?.13:.035;
const rainfallEffect=Math.min(rainfall,50)/10*rainMultiplier;
const windEffect=Math.min(condition.windSpeedKph??0,100)/100*.17;
const eventDistanceFactor=input.eventDistanceKm===null?.22:Math.exp(-input.eventDistanceKm/6);
const eventEffect=eventWeights[input.eventType]*eventDistanceFactor;
const factors=[
{key:'time',label:'Time of day',logit:hourContext,explanation:'Overnight and mid-day adjustments are scenario assumptions.'},
{key:'rush',label:'Rush-hour assumption',logit:isRush?1.05:0,explanation:isRush?'Weekday 07:00–09:59 or 16:00–18:59; not learned from Baku traffic history.':'No assumed weekday rush-hour uplift.'},
{key:'day',label:'Day type',logit:weekend?-.34:0,explanation:weekend?'Weekend traffic modifier is hypothetical.':'Weekday baseline; no local holiday calendar is connected.'},
{key:'temperature',label:'Temperature',logit:temperatureEffect,explanation:'A symmetric extreme-temperature modifier around 18°C; not an observed relationship.'},
{key:'weather',label:'Weather condition',logit:weatherEffect(condition.weather,isRush,weekend),explanation:'Weather effect varies by scenario context and is not learned; rain is not assumed to always raise congestion.'},
{key:'rainfall',label:'Rainfall amount',logit:rainfallEffect,explanation:condition.rainfallMm===null?'Rainfall amount unavailable; no amount modifier applied.':'Assumption-based rainfall modifier; its sign depends on day type.'},
{key:'wind',label:'Wind speed',logit:windEffect,explanation:condition.windSpeedKph===null?'Wind speed unavailable; no wind modifier applied.':'Capped, hypothetical wind modifier.'},
{key:'event',label:'Special event',logit:eventEffect,explanation:input.eventType==='none'?'No event selected.':input.eventDistanceKm===null?'Event distance unknown; only 22% of the generic event modifier is used.':'Hypothetical event effect decays with entered distance; no event schedule is connected.'},
{key:'location',label:'Location',logit:0,explanation:input.latitude===null?'No verified location traffic profile; location effect is neutral.':'Coordinates recorded, but no location-specific traffic data is connected.'}
];
const score=-2.15+factors.reduce((total,factor)=>total+factor.logit,0);
const cumulativeModerate=logistic(score+1.2);
const cumulativeHeavy=logistic(score);
const severe=logistic(score-1.2);
const probabilities={low:1-cumulativeModerate,moderate:cumulativeModerate-cumulativeHeavy,heavy:cumulativeHeavy-severe,severe};
const congestionProbability=probabilities.heavy+probabilities.severe;
const lowScore=score-.65,highScore=score+.65;
return {
hour,weather:condition.weather,weatherLabel:weatherLabels[condition.weather],
temperatureC:condition.temperatureC,rainfallMm:condition.rainfallMm,windSpeedKph:condition.windSpeedKph,
dayOfWeek:dayNames[actualWeekday],isWeekend:weekend,rushHour:isRush,score,probabilities,congestionProbability,
uncertainty:{lower:logistic(lowScore),upper:logistic(highScore),method:'assumption_sensitivity_not_statistical'},
factors
};
}
function summarize(points){
const count=points.length;
const probabilities=Object.fromEntries(['low','moderate','heavy','severe'].map(key=>[key,points.reduce((total,point)=>total+point.probabilities[key],0)/count]));
return {
congestionProbability:probabilities.heavy+probabilities.severe,
probabilities,
uncertainty:{
lower:points.reduce((total,point)=>total+point.uncertainty.lower,0)/count,
upper:points.reduce((total,point)=>total+point.uncertainty.upper,0)/count,
method:'assumption_sensitivity_not_statistical'
}
};
}
function evaluateScenario(input,dayType='actual',conditionOverride=null){
const hours=input.fullDay?Array.from({length:24},(_,hour)=>hour):[Number(input.time.slice(0,2))];
const points=hours.map(hour=>evaluateAt(input,hour,dayType,conditionOverride));
return {...summarize(points),points};
}
function summarizeScenario(input,dayType='actual',conditionOverride=null){
const {points,...summary}=evaluateScenario(input,dayType,conditionOverride);
return summary;
}
function predictCongestion(rawInput){
const input=normalizeInput(rawInput);
const hourly=Array.from({length:24},(_,hour)=>evaluateAt(input,hour));
const weeklyHeatmap=dayNames.map((day,index)=>({
day,
hours:Array.from({length:24},(_,hour)=>{
const item=evaluateAt(input,hour,index===0||index===6?'weekend':'weekday');
return {hour,congestionProbability:item.congestionProbability,weatherLabel:item.weatherLabel};
})
}));
const selectedHour=input.fullDay?null:Number(input.time.slice(0,2));
const main=input.fullDay?summarize(hourly):hourly[selectedHour];
const mostLikelyCongestedHour=hourly.reduce((best,item)=>item.congestionProbability>best.congestionProbability?item:best,hourly[0]);
const lowestRiskHour=hourly.reduce((best,item)=>item.congestionProbability<best.congestionProbability?item:best,hourly[0]);
const temperatureValues=[5,15,25,35].map(temperatureC=>{
const condition={temperatureC,weather:input.weather,rainfallMm:input.rainfallMm,windSpeedKph:input.windSpeedKph};
return {temperatureC,...summarizeScenario(input,'actual',condition)};
});
const weatherValues=weatherTypes.map(weather=>{
const rainfallMm=weather==='rainy'?(input.rainfallMm??5):weather==='heavy_rain'?(input.rainfallMm??15):null;
const condition={temperatureC:input.temperatureC,weather,rainfallMm,windSpeedKph:input.windSpeedKph};
return {weather,weatherLabel:weatherLabels[weather],...summarizeScenario(input,'actual',condition)};
});
const dayTypeValues=['weekday','weekend'].map(dayType=>({dayType,...summarizeScenario(input,dayType)}));
const focusedFactors=input.fullDay
?hourly.reduce((all,item)=>{for(const factor of item.factors){const found=all.find(value=>value.key===factor.key);if(found)found.logit+=factor.logit/24;else all.push({...factor,logit:factor.logit/24})}return all},[])
:hourly[selectedHour].factors;
return {
...main,
location:input.location,date:input.date,fullDay:input.fullDay,time:input.time,
hourly:hourly.map(({hour,weather,weatherLabel,temperatureC,rainfallMm,windSpeedKph,dayOfWeek,isWeekend,rushHour,probabilities,congestionProbability,uncertainty})=>({hour,weather,weatherLabel,temperatureC,rainfallMm,windSpeedKph,dayOfWeek,isWeekend,rushHour,probabilities,congestionProbability,uncertainty})),
weeklyHeatmap,
selectedHour:input.fullDay?null:hourly[selectedHour],
mostLikelyCongestedHour:{hour:mostLikelyCongestedHour.hour,congestionProbability:mostLikelyCongestedHour.congestionProbability},
lowestRiskHour:{hour:lowestRiskHour.hour,congestionProbability:lowestRiskHour.congestionProbability},
factors:focusedFactors,
analytics:{temperature:temperatureValues,weather:weatherValues,dayType:dayTypeValues},
congestionDefinition:'Heavy or severe hypothetical ordinal score category (latent scenario threshold 0); congestion probability is P(heavy) + P(severe). No measured road-speed threshold is available.',
modelStatus:'hypothetical_rule_based_scenario',trainingStatus:'not_trained_no_labelled_traffic_data',
dataStatus:'simulated',isLive:false
};
}
module.exports={CongestionInputError,predictCongestion,weatherTypes,eventTypes};
