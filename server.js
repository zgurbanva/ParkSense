const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {forecast,sites}=require('./model');
const {CongestionInputError,predictCongestion}=require('./congestion-model');
const dataSources=JSON.parse(fs.readFileSync(path.join(__dirname,'data','sources.json'),'utf8'));
const files={'/':['index.html','text/html'],'/app.js':['app.js','text/javascript'],'/theme.css':['theme.css','text/css']};
class RequestError extends Error{
constructor(status,message){super(message);this.status=status}
}
async function readJsonBody(req,limit=2048){
const chunks=[];let size=0;
for await(const chunk of req){
size+=chunk.length;
if(size>limit)throw new RequestError(413,'Request too large');
chunks.push(chunk);
}
try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
catch(error){if(error instanceof SyntaxError)throw new RequestError(400,'Malformed JSON');throw error}
}
const server=http.createServer(async(req,res)=>{
function send(status,data,type='application/json'){
res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
res.end(type==='application/json'?JSON.stringify(data):data);
}
const url=req.url.split('?')[0];
if(req.method==='GET'&&Object.hasOwn(files,url)){
const [name,type]=files[url];return send(200,fs.readFileSync(path.join(__dirname,'public',name)),type)
}
if(req.method==='GET'&&(url==='/api/v1/health'||url==='/api/health'))return send(200,{status:'ok',mode:'simulated_demo',isLive:false});
if(req.method==='GET'&&(url==='/api/v1/locations'||url==='/api/locations'))return send(200,sites);
if(req.method==='GET'&&url==='/api/v1/data-sources')return send(200,{datasets:dataSources.datasets});
const congestionRequest=req.method==='POST'&&url==='/api/v1/congestion-probability';
const forecastRequest=req.method==='POST'&&['/api/v1/forecasts','/api/forecast'].includes(url);
if(!congestionRequest&&!forecastRequest)return send(404,{error:'Unknown endpoint'});
if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))return send(415,{error:'Content-Type must be application/json'});
let body;
try{body=await readJsonBody(req,congestionRequest?16384:2048)}
catch(error){
if(error instanceof RequestError)return send(error.status,{error:error.message});
console.error('Failed to read forecast request',error);
return send(500,{error:'Unable to read forecast request'});
}
if(!body||Array.isArray(body)||typeof body!=='object')return send(400,{error:'Scenario must be a JSON object'});
if(congestionRequest){
try{return send(200,predictCongestion(body))}
catch(error){
if(error instanceof CongestionInputError)return send(400,{error:error.message});
console.error('Congestion probability calculation failed',error);
return send(500,{error:'Congestion probability calculation failed'});
}
}
try{return send(200,forecast(body))}
catch(error){
if(error instanceof Error&&error.message==='Invalid scenario')return send(400,{error:error.message});
console.error('Forecast calculation failed',error);
return send(500,{error:'Forecast calculation failed'});
}
});
if(require.main===module){const port=Number(process.env.PORT||3000);server.listen(port,'127.0.0.1',()=>console.log('ParkSense → http://127.0.0.1:'+port))}
module.exports=server;
