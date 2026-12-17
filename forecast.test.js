const test=require('node:test'),assert=require('node:assert/strict'),server=require('./server'),{forecast}=require('./model');
const scenario={i:0,h:18,day:0,traffic:1,weather:0,eventType:0};
test('Probability bounds and counts across all destinations and hours',()=>{
for(let i=0;i<8;i++)for(let h=0;h<24;h++){
const r=forecast({...scenario,i,h});
assert.equal(r.bins.reduce((a,b)=>a+b),10000);
assert.equal(r.w+r.bins[0],10000);
assert.ok(r.expectedSpaces>=0&&r.expectedSpaces<=r.capacity);
assert.ok(r.hourly.every(v=>v>=0&&v<=1));
assert.equal(r.hourly[h],r.locations[i]);
assert.ok(Math.abs(r.probability-r.hourly[h])<.05);
assert.equal(r.dataStatus,'simulated');
assert.equal(r.modelStatus,'simulated_baseline');
assert.equal(r.isLive,false);
assert.ok(Math.abs(r.probability+r.probabilityFull-1)<1e-12);
assert.ok(Math.abs(r.expectedOccupancyRate-(1-r.expectedSpaces/r.capacity))<1e-12);
assert.deepEqual(r.horizons.map(item=>item.minutes),[15,30,60]);
for(const horizon of r.horizons){
assert.ok(horizon.probabilityAvailable>=0&&horizon.probabilityAvailable<=1);
assert.ok(Math.abs(horizon.probabilityAvailable+horizon.probabilityFull-1)<1e-12);
assert.ok(horizon.expectedOccupancyRate>=0&&horizon.expectedOccupancyRate<=1);
assert.ok(horizon.availabilityInterval95.lower<=horizon.probabilityAvailable);
assert.ok(horizon.availabilityInterval95.upper>=horizon.probabilityAvailable);
}
}});
test('More traffic reduces model probability',()=>assert.ok(forecast(scenario).hourly[18]>forecast({...scenario,traffic:2}).hourly[18]));
test('Versioned and legacy HTTP APIs preserve the simulation contract',async t=>{
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
t.after(()=>server.close());
const root='http://127.0.0.1:'+server.address().port;
const html=await (await fetch(root)).text();
assert.match(html,/data-page="overview"/);
assert.match(html,/data-page="traffic"/);
assert.match(html,/data-page="simulator"/);
assert.match(html,/Simulated data · no live feeds connected/);
const health=await fetch(root+'/api/v1/health');
assert.equal(health.status,200);
assert.deepEqual(await health.json(),{status:'ok',mode:'simulated_demo',isLive:false});
const sources=await (await fetch(root+'/api/v1/data-sources')).json();
assert.equal(sources.datasets.length,4);
assert.ok(sources.datasets.every(source=>source.status==='metadata_registered'&&!source.parkingOccupancySource&&!source.rawDataAvailable));
const locations=await (await fetch(root+'/api/v1/locations')).json();
assert.equal(locations.length,8);
const forecastResponse=await fetch(root+'/api/v1/forecasts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(scenario)});
assert.equal(forecastResponse.status,200);
const result=await forecastResponse.json();
assert.equal(result.dataStatus,'simulated');
assert.equal(result.isLive,false);
assert.deepEqual(result.horizons.map(item=>item.minutes),[15,30,60]);
assert.equal((await fetch(root+'/api/v1/forecasts',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,400);
assert.equal((await fetch(root+'/api/v1/forecasts',{method:'POST',headers:{'Content-Type':'application/json'},body:'not-json'})).status,400);
assert.equal((await fetch(root+'/api/v1/forecasts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({i:99,h:18,day:0,traffic:1,weather:0,eventType:0})})).status,400);
assert.equal((await fetch(root+'/api/v1/forecasts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({value:'x'.repeat(2048)})})).status,413);
assert.equal((await fetch(root+'/api/v1/forecasts',{method:'POST',body:'{}'})).status,415);
const legacy=await fetch(root+'/api/forecast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(scenario)});
assert.equal(legacy.status,200);
assert.equal((await legacy.json()).dataStatus,'simulated');
});
