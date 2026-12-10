import pathlib,os,pwd,subprocess,json,datetime
u=pwd.getpwnam('me'); base=pathlib.Path('/home/me/rig')
for rel in ['data','data/caido','data/chromium','config/systemd','state/dolt','state/dolt/rig']:
 p=base/rel; p.mkdir(parents=True,exist_ok=True); os.chown(p,u.pw_uid,u.pw_gid); p.chmod(0o750)
for name,body in [('rig-caido.service',"[Unit]\nDescription=rig Caido instance\nWants=network-online.target\nAfter=network-online.target\n\n[Service]\nType=simple\nUser=me\nGroup=me\nWorkingDirectory=/home/me/rig\nUMask=0077\nExecStart=/usr/local/bin/caido-cli --no-open --proxy-listen 127.0.0.1:8080 --ui-listen 127.0.0.1:8081 --data-path /home/me/rig/data/caido\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target\n"),('rig-chromium.service',"[Unit]\nDescription=rig investigation browser (enable after JXScout setup)\nWants=network-online.target\nAfter=network-online.target\n\n[Service]\nType=simple\nUser=me\nGroup=me\nWorkingDirectory=/home/me/rig\nUMask=0077\nExecStart=/usr/bin/chromium --headless=new --remote-debugging-address=127.0.0.1 --remote-debugging-port=9222 --user-data-dir=/home/me/rig/data/chromium --proxy-server=http://127.0.0.1:3334 --proxy-bypass-list=<-loopback> --disable-background-networking --disable-component-update --disable-sync --no-first-run --no-default-browser-check about:blank\nRestart=on-failure\nRestartSec=5\n\n[Install]\nWantedBy=multi-user.target\n")]:
 p=pathlib.Path('/etc/systemd/system')/name
 if p.exists() and p.read_text()!=body: raise RuntimeError('Existing unit differs: '+str(p))
 p.write_text(body); p.chmod(0o644)
 copy=base/'config/systemd'/name; copy.write_text(body); os.chown(copy,u.pw_uid,u.pw_gid); copy.chmod(0o640)
db=base/'state/dolt/rig'
if not (db/'.dolt').exists():
 subprocess.run(['runuser','-u','me','--','/usr/local/bin/dolt','init','--name=rig','--email=rig@localhost','--initial-branch=main'],cwd=db,check=True)
r=subprocess.run(['runuser','-u','me','--','/usr/local/bin/dolt','sql','-r','json','-q','SELECT DOLT_HASHOF(\"HEAD\") AS initial_commit'],cwd=db,check=True,capture_output=True,text=True)
print('DOLT_INITIAL',r.stdout.strip())
s={'database_path':str(db),'branch':'main','schema_installed':False,'writer_installed':False,'sql_listener_started':False,'initial_commit':json.loads(r.stdout)['rows'][0]['initial_commit'],'updated_at':datetime.datetime.now(datetime.timezone.utc).isoformat()}
p=base/'state/dolt-initialization.json'; p.write_text(json.dumps(s,indent=2)+'\n'); os.chown(p,u.pw_uid,u.pw_gid); p.chmod(0o640)
subprocess.run(['systemctl','daemon-reload'],check=True)
subprocess.run(['systemctl','enable','--now','rig-caido'],check=True)
print('CAIDO_SERVICE',subprocess.run(['systemctl','is-active','rig-caido'],capture_output=True,text=True).stdout.strip())
print('CHROMIUM_SERVICE',subprocess.run(['systemctl','is-enabled','rig-chromium'],capture_output=True,text=True).stdout.strip())
print('No target configured; Chromium unit remains disabled.')
