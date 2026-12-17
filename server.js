const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {forecast,sites}=require('./model');
const files={'/':['index.html','text/html'],'/app.js':['app.js','text/javascript'],'/theme.css':['theme.css','text/css']};
const server=http.createServer(async(req,res)=>{
function send(status,data,type='application/json'){
res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
res.end(type==='application/json'?JSON.stringify(data):data);
}
const url=req.url.split('?')[0];
if(req.method==='GET'&&Object.hasOwn(files,url)){
const [name,type]=files[url];return send(200,fs.readFileSync(path.join(__dirname,'public',name)),type)
}
if(req.method==='GET'&&url==='/api/locations')return send(200,sites);
if(req.method!=='POST'||url!=='/api/forecast')return send(404,{error:'Unknown endpoint'});
try{
let body='';for await(const chunk of req){body+=chunk;if(body.length>2048)return send(413,{error:'Request too large'})}
send(200,forecast(JSON.parse(body)));
}catch{send(400,{error:'Invalid scenario'})}
});
if(require.main===module){const port=Number(process.env.PORT||3000);server.listen(port,'127.0.0.1',()=>console.log('ParkSense → http://127.0.0.1:'+port))}
module.exports=server;
