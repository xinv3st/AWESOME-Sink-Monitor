export function build(original){
let s=original;
function patch(before,after){
 if(s.split(before).length!==2) throw Error('Unsupported Factory Deck build: '+before);
 s=s.replace(before,()=>after);
}
patch(':zn(t)).map(e=>({...e,...hr.smoothed(e.id)??{}})',':zn(t)).map(e=>withSink({...e,...hr.smoothed(e.id)??{}},localRates(hr.settings.host,hr.get("getSessionInfo")))');
patch('o=t.full?Math.max(0,Vn(e)):Vn(e)','o=t.full&&!e.sink?Math.max(0,Vn(e)):Vn(e)');
patch('const f=d??(void 0!==a?', 'if(e.sinkMissing)return{icon:"factory",title:e.name,value:"?",sub:"Sink ?",tone:"dim"};const f=d??(void 0!==a?');
patch('const f=d??(void 0!==a?n.inStock','const f=e.sink&&!u?n.madeUsed(An(e.prod,r),An(e.cons,r)):d??(void 0!==a&&!e.sink?n.inStock');
const rows='zn(hr.get("getProdStats")).map(e=>({...e,...hr.smoothed(e.id)??{}}))';
if(s.split(rows).length!==3)throw Error('Missing summaries');
s=s.replaceAll(rows,'zn(hr.get("getProdStats")).map(e=>withSink({...e,...hr.smoothed(e.id)??{}},localRates(hr.settings.host,hr.get("getSessionInfo"))))');
patch('Vn(e)<0&&!xr(t?.get(e.id))','Vn(e)<0&&(e.sink||!xr(t?.get(e.id)))');
patch('function _r(e,t,n,r,i){','function _r(e,t,n,r,i){if(e.some(x=>x.sinkMissing))return{overview:{icon:"factory",title:n==="surplus"?r.surplus2:r.deficit,value:"?",sub:"Sink ?",tone:"dim"},list:[]};');
patch('getResourceSink:8e3','getSinkList:6e4,getResourceSink:8e3');
patch('kinds=Object.keys(Yl);async press(e){',`kinds=Object.keys(Yl);
sinkPage=0;
sinkDisplay(slot){
 return sinkView(slot,this.sinkPage,localRates(hr.settings.host,hr.get("getSessionInfo")),hr.get("getSinkList"),id=>hr.icon(id),An,Rl());
}
async press(e){
 if(Number.isInteger(e.settings.sinkSlot)){
   this.sinkPage=(this.sinkPage+1)%this.sinkDisplay(1).pages;
   this.schedule();return;
 }`);
patch('endpoints(e){return[...new Set(Object.values(Yl).flat())]}compute(e,t){','endpoints(e){if(Number.isInteger(e.sinkSlot))return["getSessionInfo","getSinkList"];return[...new Set(Object.values(Yl).flat())]}compute(e,t){if(Number.isInteger(e.sinkSlot))return this.sinkDisplay(e.sinkSlot);');
s=s.replaceAll('return["getProdStats","getStorageInv","getFluidBuffer"]','return["getProdStats","getStorageInv","getFluidBuffer","getSessionInfo"]');
return 'import {sinkView,withSink,localRates} from "./sink.mjs";\n'+s;
}
