from pathlib import Path
from uuid import uuid4
import zipfile,json,hashlib,sys
def uid():return str(uuid4())
out=Path(sys.argv[2])
out.mkdir(exist_ok=True)
mod=Path('FactoryDeckSink')
metadata=json.loads((mod/'FactoryDeckSink.uplugin').read_text())
assert metadata['Version']==int(metadata['SemVersion'].split('.')[0])
assert metadata['VersionName']==metadata['SemVersion']
required={entry["Name"]:entry["SemVersion"] for entry in metadata["Plugins"] if entry.get("Enabled") and not entry.get("Optional",False)}
assert required.get("FicsitRemoteMonitoring") and required.get("SML"),"Both FRM and SML must be mandatory"
bin=Path(sys.argv[1])
dll='FactoryGameSteam-FactoryDeckSink-Win64-Shipping.dll'
modules={'BuildId':'SML','Modules':{'FactoryDeckSink':dll}}
def put(z,path,obj):z.writestr(path,json.dumps(obj,indent=2))
for name,prefix in [('FactoryDeckSink','Windows/'),('AWESOME-Sink-Monitor-Steam','FactoryDeckSink/')]:
 with zipfile.ZipFile(out/(name+'.zip'),'w',zipfile.ZIP_DEFLATED) as z:
  for f in ['FactoryDeckSink.uplugin','Resources/Icon128.png']:z.write(mod/f,prefix+f)
  z.write(bin/dll,prefix+'Binaries/Win64/'+dll)
  put(z,prefix+'Binaries/Win64/FactoryGameSteam-Win64-Shipping.modules',modules)
plugin='dk.udbyandersen.factory-deck'
model='20GBD9901'
def action(name,settings):
 return dict(ActionID=uid(),Name=name,LinkedTitle=False,Plugin=dict(Name='Factory Deck for Satisfactory',UUID=plugin,Version='1.9.1.0'),Resources=None,Settings=settings,State=0,States=[{}],UUID=plugin+'.'+name)
def page(name,keys):
 return dict(Controllers=[dict(Type='Keypad',Actions=keys),dict(Type='Encoder',Actions=None)],Name=name,Icon='')
root='Profiles/'+uid().upper()+'.sdProfile/'
home,blank,folder=uid(),uid(),uid()
def path(i):return root+'Profiles/'+i.upper()+'/'
def nav(name,kind,settings):
 a=action(name,settings)
 a['UUID']='com.elgato.streamdeck.profile.'+kind
 a['Plugin']=dict(Name=name,UUID=a['UUID'],Version='1.0')
 return a
entry=nav('Create Folder','openchild',dict(ProfileUUID=folder))
entry['States']=[dict(Image='Images/Sink.png',ShowTitle=False,Title='Sink')]
back=nav('Parent Folder','backtoparent',{})
keys={'0,0':back}
for i,k in enumerate(['1,0','2,0','3,0','0,1','1,1','2,1','3,1']):
 keys[k]=action('readout',dict(kind='sink',sinkSlot=i))
profile=out/'Sink.streamDeckProfile'
with zipfile.ZipFile(profile,'w',zipfile.ZIP_DEFLATED) as z:
 put(z,'package.json',dict(AppVersion='7.1.0.0',DeviceModel=model,DeviceSettings=None,FormatVersion=1,OSType='Windows',OSVersion='10.0',RequiredPlugins=[plugin]))
 put(z,root+'manifest.json',dict(Device=dict(Model=model,UUID=''),Name='AWESOME Sink Monitor',Pages=dict(Current=home,Default=blank,Pages=[home]),Version='3.0'))
 put(z,path(blank)+'manifest.json',page('',None))
 put(z,path(home)+'manifest.json',page('AWESOME Sink Monitor',{'0,0':entry}))
 z.write('docs/Sink.png',path(home)+'Images/Sink.png')
 put(z,path(folder)+'manifest.json',page('Sink',keys))
with zipfile.ZipFile(out/'AWESOME-Sink-Monitor-Companion.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in Path('Companion').iterdir():
  if f.suffix in ['.cmd','.mjs']:z.write(f,f.name)
 z.write(profile,profile.name)
 z.write('README.md')
 for name in ['monitor.gif','comparison.png','with.png','without.png']:z.write('docs/'+name)
files=[out/f for f in ('FactoryDeckSink.zip','AWESOME-Sink-Monitor-Steam.zip','AWESOME-Sink-Monitor-Companion.zip')]
for f in files:
 with zipfile.ZipFile(f) as z:assert z.testzip() is None
(out/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in files))
