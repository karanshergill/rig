import os, json, pathlib, subprocess, urllib.request, hashlib, shutil, traceback, datetime
BASE=pathlib.Path("/home/me/rig")
STATE=BASE/"state"/"bootstrap-base.json"
CACHE=pathlib.Path("/var/cache/rig")
CACHE.mkdir(parents=True,exist_ok=True)
def save(stage, **extra):
    data={"stage":stage,"updated_at":datetime.datetime.now(datetime.timezone.utc).isoformat(),**extra}
    temp=STATE.with_suffix(".tmp")
    temp.write_text(json.dumps(data,indent=2))
    os.chown(temp,1001,1003)
    os.replace(temp,STATE)
    print(json.dumps(data),flush=True)
def run(args, **kwargs):
    print("RUN "+json.dumps(args),flush=True)
    return subprocess.run(args,check=True,**kwargs)
try:
    save("installing_base_packages")
    env=os.environ.copy()
    env["DEBIAN_FRONTEND"]="noninteractive"
    run(["apt-get","update"],env=env)
    run(["apt-get","install","-y","--no-install-recommends","ca-certificates","curl","git","jq","xz-utils","unzip","tar","python3-venv","build-essential","pkg-config","ripgrep","chromium","fonts-liberation"],env=env)
    save("selecting_node_lts")
    with urllib.request.urlopen("https://nodejs.org/dist/index.json",timeout=45) as r:
        releases=json.load(r)
    candidates=[x for x in releases if x.get("lts") and x["version"].startswith("v24.") and "linux-x64" in x.get("files",[])]
    item=max(candidates,key=lambda x:tuple(map(int,x["version"][1:].split("."))))
    version=item["version"]
    if tuple(map(int,version[1:].split("."))) < (24,15,0):
        raise RuntimeError("No compatible Node 24 LTS release found")
    archive_name="node-"+version+"-linux-x64.tar.xz"
    base="https://nodejs.org/dist/"+version+"/"
    with urllib.request.urlopen(base+"SHASUMS256.txt",timeout=45) as r:
        sums=r.read().decode()
    expected=next(line.split()[0] for line in sums.splitlines() if line.split()[-1]==archive_name)
    archive=CACHE/archive_name
    save("downloading_node",node_version=version,node_url=base+archive_name,node_sha256=expected)
    with urllib.request.urlopen(base+archive_name,timeout=90) as r,archive.open("wb") as f:
        shutil.copyfileobj(r,f)
    actual=hashlib.sha256(archive.read_bytes()).hexdigest()
    if actual!=expected:
        raise RuntimeError("Node checksum mismatch")
    dest=pathlib.Path("/opt")/("node-"+version+"-linux-x64")
    dest.mkdir(exist_ok=True)
    run(["tar","-xJf",str(archive),"-C",str(dest),"--strip-components=1"])
    for binary in ["node","npm","npx"]:
        target=dest/"bin"/binary
        link=pathlib.Path("/usr/local/bin")/binary
        if link.exists() or link.is_symlink():
            if not link.is_symlink() or os.readlink(link)!=str(target):
                raise RuntimeError("Refusing to replace existing "+str(link))
        else:
            link.symlink_to(target)
    versions={}
    for name,args in {"node":["node","--version"],"npm":["npm","--version"],"chromium":["chromium","--version"],"git":["git","--version"],"rg":["rg","--version"]}.items():
        p=run(args,capture_output=True,text=True)
        versions[name]=p.stdout.strip().splitlines()[0]
    save("complete",versions=versions,node_source=base+archive_name,node_sha256=expected)
except Exception as e:
    traceback.print_exc()
    save("failed",error=type(e).__name__+": "+str(e))
    raise

