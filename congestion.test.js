const test=require('node:test');
const assert=require('node:assert/strict');
const server=require('./server');
const {predictCongestion}=require('./congestion-model');

const scenario={
location:'Baku, Azerbaijan',date:'2026-12-17',time:'08:00',fullDay:false,
temperatureC:15,weather:'sunny',rainfallMm:null,windSpeedKph:null,
eventType:'none',eventDistanceKm:null,latitude:null,longitude:null
};

test('Congestion categories are exclusive and the main probability is heavy plus severe',()=>{
const result=predictCongestion(scenario);
const total=Object.values(result.probabilities).reduce((sum,value)=>sum+value,0);
assert.ok(Math.abs(total-1)<1e-12);
assert.equal(result.congestionProbability,result.probabilities.heavy+result.probabilities.severe);
assert.equal(result.modelStatus,'hypothetical_rule_based_scenario');
assert.equal(result.trainingStatus,'not_trained_no_labelled_traffic_data');
assert.equal(result.isLive,false);
assert.equal(result.hourly.length,24);
assert.equal(result.weeklyHeatmap.length,7);
assert.ok(result.weeklyHeatmap.every(row=>row.hours.length===24));
});

test('Weather, temperature, hour, event distance, and day type change scenario outputs',()=>{
const sunny=predictCongestion(scenario);
const rainy=predictCongestion({...scenario,weather:'rainy',rainfallMm:8});
const colder=predictCongestion({...scenario,temperatureC:5});
const offPeak=predictCongestion({...scenario,time:'13:00'});
const nearbyEvent=predictCongestion({...scenario,eventType:'football',eventDistanceKm:1});
const distantEvent=predictCongestion({...scenario,eventType:'football',eventDistanceKm:40});
assert.notEqual(sunny.congestionProbability,rainy.congestionProbability);
assert.notEqual(sunny.congestionProbability,colder.congestionProbability);
assert.notEqual(sunny.congestionProbability,offPeak.congestionProbability);
assert.ok(nearbyEvent.congestionProbability>distantEvent.congestionProbability);
const weekend=predictCongestion({...scenario,date:'2026-12-19',weather:'rainy',rainfallMm:8});
const weekendSunny=predictCongestion({...scenario,date:'2026-12-19',weather:'sunny',rainfallMm:null});
assert.ok(weekend.congestionProbability<weekendSunny.congestionProbability);
});

test('Full-day mode returns all hours and identifies extrema',()=>{
const result=predictCongestion({...scenario,date:'2026-12-18',time:null,fullDay:true});
assert.equal(result.hourly.length,24);
assert.equal(result.fullDay,true);
assert.ok(result.mostLikelyCongestedHour.hour>=0&&result.mostLikelyCongestedHour.hour<24);
assert.ok(result.lowestRiskHour.hour>=0&&result.lowestRiskHour.hour<24);
assert.ok(result.hourly.every(item=>item.probabilities.low+item.probabilities.moderate+item.probabilities.heavy+item.probabilities.severe>0.999999));
});

test('Hourly weather conditions are kept distinct in a full-day scenario',()=>{
const hourlyWeather=Array.from({length:24},(_,hour)=>({hour,temperatureC:hour<12?8:27,weather:hour<12?'sunny':'rainy',rainfallMm:hour<12?0:4,windSpeedKph:12}));
const result=predictCongestion({...scenario,time:null,fullDay:true,hourlyWeather});
assert.equal(result.hourly[0].weather,'sunny');
assert.equal(result.hourly[18].weather,'rainy');
assert.equal(result.hourly[18].temperatureC,27);
});

test('Congestion API validates inputs and exposes simulation provenance',async t=>{
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
t.after(()=>server.close());
const root=`http://127.0.0.1:${server.address().port}`;
const response=await fetch(`${root}/api/v1/congestion-probability`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(scenario)});
assert.equal(response.status,200);
const result=await response.json();
assert.match(result.congestionDefinition,/latent scenario threshold 0/);
assert.equal(result.dataStatus,'simulated');
assert.equal(Object.keys(result.analytics).length,3);
const invalid=await fetch(`${root}/api/v1/congestion-probability`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...scenario,date:'2026-02-31'})});
assert.equal(invalid.status,400);
const hourlyWeather=Array.from({length:24},(_,hour)=>({hour,temperatureC:18.5,weather:'cloudy',rainfallMm:1.2,windSpeedKph:12.4}));
const largeBody=JSON.stringify({...scenario,time:null,fullDay:true,hourlyWeather});
assert.ok(Buffer.byteLength(largeBody)>2048);
const fullDay=await fetch(`${root}/api/v1/congestion-probability`,{method:'POST',headers:{'Content-Type':'application/json'},body:largeBody});
assert.equal(fullDay.status,200);
assert.equal((await fullDay.json()).hourly.length,24);
});
