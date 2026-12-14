import {appendFileSync,readFileSync,statSync,openSync,readSync,closeSync} from "node:fs";
import {join} from "node:path";
let status="";
let lastRead=0, snapshot=null, lastPause, lastSession, witnessed;
function currentRun(path,mtime) {
 // The game stops writing during a pause. Reject a previous process's file.
 const header=Buffer.alloc(100);
 const fd=openSync(join(path,"Logs","FactoryGame.log"),"r");
 try {readSync(fd,header,0,100,0)} finally {closeSync(fd)}
 const m=header.toString().match(/Log file open, (\d+)\/(\d+)\/(\d+) (\d+):(\d+):(\d+)/);
 if(!m)return false;
 const [,month,day,year,h,min,sec]=m.map(Number);
 return mtime>=new Date(year<100?2000+year:year,month-1,day,h,min,sec).getTime();
}
export function parseSink(data,age) {
 if(!(age>=-5 && age<8500) || data?.version!==1 || !Number.isFinite(data.seconds) ||
    data.seconds<5 || data.seconds>70 || !data.counts || Array.isArray(data.counts) || typeof data.counts!=="object") return null;
 const rates=new Map();
 for(const [key,value] of Object.entries(data.counts)){
  if(!Number.isSafeInteger(value)||value<0) return null;
  rates.set(key,60*value/data.seconds);
 }
 return rates;
}
export function localRates(host,info){
 if(!/^(localhost|127\.0\.0\.1|\[?::1\]?)(:\d+)?\/?$/i.test((host||"localhost").trim().replace(/^https?:\/\//i,""))) return undefined;
 const now=Date.now();
 const state=Array.isArray(info)?info[0]:info;
 const paused=state?.IsPaused===true;
 const session=state&&JSON.stringify([state.SessionName,state.Seed]);
 if(now-lastRead>=500 || now<lastRead || paused!==lastPause || session!==lastSession){
  lastPause=paused;
  if(session!==lastSession)witnessed=undefined;
  lastSession=session;
  lastRead=now;
  try {
   const path=join(process.env.LOCALAPPDATA,"FactoryGame","Saved","FactoryDeckSink.json");
   const stamp=statSync(path).mtimeMs;
   const data=JSON.parse(readFileSync(path,"utf8"));
   const age=now-stamp;
   const hold=paused && age>=8500 && (witnessed===stamp || (currentRun(join(process.env.LOCALAPPDATA,"FactoryGame","Saved"),stamp)));
   snapshot=parseSink(data,hold?0:age);
   if(snapshot){witnessed=stamp; snapshot.paused=paused;}
  } catch {snapshot=null}
 }
 if(process.env.AWESOME_SINK_DIAGNOSTICS==="1"){
  const next=snapshot?(paused?"held":"active"):"missing";
  if(next!==status){
   status=next;
   try{appendFileSync(join(process.env.LOCALAPPDATA,"FactoryGame","Saved","SinkMonitor-status.log"),new Date().toISOString()+" "+status+" types="+(snapshot?.size??0)+"\n")}catch{}
  }
 }
 return snapshot;
}
export function withSink(item,rates){
 if(rates===undefined || item.fluid) return item;
 if(!rates) return {...item,sinkMissing:true};
 const sink=rates.get(item.cls)||0;
 return {...item,cons:item.cons+sink,sink};
}

export function sinkView(slot,page,rates,prices,icon,format,lang) {
 const da=lang==="da";
 const rows=Array.from(rates||[]).filter(([,n])=>n>0).sort(([a],[b])=>a.localeCompare(b));
 const pages=Math.max(1,Math.ceil(rows.length/5));
 const index=page%pages;
 const result=view=>({view:rates?.paused&&slot<2?{...view,sub:slot===0?"/min · Pause":"Pause",tone:"dim"}:view,items:[],pages});
 const blank={icon:"sink",title:"",value:"",tone:"dim"};
 const label=slot===0?"Point"+(da?"":"s"):da?"Varer":"Items";
 if(!rates)return result(slot>1?blank:{icon:"sink",title:label,value:"?",sub:"Sink ?",tone:"dim"});
 const byId=new Map((Array.isArray(prices)?prices:[]).map(x=>[x.ClassName,x]));
 const amount=rows.reduce((s,[,v])=>s+v,0);
 const points=rows.reduce((s,[id,v])=>{
   const price=byId.get(id)?.Points;
   return Number.isFinite(price)&&price>=0?s+price*v:NaN;
 },0);
 if(slot===0)return result({icon:"sink",title:label,value:Number.isFinite(points)?String(Math.round(points)):"?",sub:"/min",tone:"ok"});
 if(slot===1)return result({icon:"box",title:label,value:format(amount,lang),unit:"/min",sub:pages>1?(da?"Tryk":"Tap")+" "+(index+1)+"/"+pages:rows.length+(da?" typer":" types"),tone:"good"});
 const row=rows[index*5+slot-2];
 if(!row)return result(blank);
 const [id,n]=row,info=byId.get(id);
 return result({icon:"box",image:icon(id),title:info?.Name||id.replace(/^Desc_|_C$/g,""),value:format(n,lang),unit:"/min",sub:Number.isFinite(info?.Points)?format(n*info.Points,lang)+" pt/min":"",tone:"ok"});
}
