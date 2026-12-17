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
}});
test('More traffic reduces model probability',()=>assert.ok(forecast(scenario).hourly[18]>forecast({...scenario,traffic:2}).hourly[18]));
test('Server and client integration with simulated DOM',async t=>{
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
t.after(()=>server.close());
const root='http://127.0.0.1:'+server.address().port;
const html=await (await fetch(root)).text();
assert.equal((await fetch(root+'/api/forecast',{method:'POST',body:'{}'})).status,400);
const ctx={fetch:(url,args)=>fetch(root+url,args),Option:class{},document:{createElement:()=>({style:{}})}};
for(const [,id] of html.matchAll(/id="(\w+)"/g))ctx[id]={value:0,selectedIndex:0,style:{},hidden:true,add(){},replaceChildren(){this.list=[]},append(v){this.list.push(v)}};
await require('node:vm').runInNewContext(await (await fetch(root+'/app.js')).text(),ctx);
await ctx.render();
assert.equal(ctx.pins.list.length,8);assert.equal(ctx.bars.list.length,24);
ctx.gm.onclick();ctx.place.value=1;await ctx.render();assert.match(ctx.google.src,/Ganjlik/);assert.match(ctx.directions.href,/Ganjlik/);assert.match(ctx.prob.textContent,/%/);
});
