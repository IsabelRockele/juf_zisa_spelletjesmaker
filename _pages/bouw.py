"""Cloudflare Pages. Bouw uitsluitend statische bestanden uit de uitgecheckte Git-commit."""
import hashlib,json,os,re,subprocess as sp,sys,urllib.request,urllib.parse
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

CONFIG=Path(__file__).resolve().parent
LIMIT=25*1024*1024
def check(ok,why):
    if not ok: raise SystemExit('STOP: '+why)
def read(name):return json.loads((CONFIG/name).read_text(encoding='utf-8-sig'))
def digest(b):return hashlib.sha256(b).hexdigest()
def git(repo,*args):
    return sp.check_output(['git',*args],cwd=repo)
def patch(f,data,change):
    expected,pieces=change
    if digest(data)==expected:return data
    text=data.decode('utf8')
    spans=[]
    for old,new in pieces:
        i=text.find(old)
        check(i>=0 and text.find(old,i+1)<0 and (not spans or i>=spans[-1][1]),
              'wijziging overlapt een verhuisaanpassing in '+f)
        spans.append((i,i+len(old),new))
    for i,j,new in reversed(spans):text=text[:i]+new+text[j:]
    return text.encode('utf8')

# Nieuwe webcode in gekende publieke mappen en nieuwe tools aan de bronroot.
# Geen nieuwe servercode, tests, configuratie, documenten of prenten automatisch vrijgeven.
skip=re.compile(r'(^|/)(?:[._]|(?:[^/]*backend|dev|tmp|tests?|scripts|tools|output|node_modules|functions|vraagstukken|Takenbord_test|private|admin|secrets?|credentials|serviceaccount|server|firebase|config|wrangler)(?:[./_-]|$))|(?:^|[/_.-])(?:test|spec|backup|kopie|proef|secret|private|credentials?|server)(?:[./_-]|$)',re.I)
secret=re.compile(rb'-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----|"(?:private_key|client_secret|refresh_token)"\s*:\s*"[^"]{8}|(?:sk-ant-|gh[pousr]_|github_pat_|xkeysib-|\blive_|\btest_)[a-zA-Z0-9_-]{26,}|AKIA[A-Z0-9]{16}|eyJ[a-zA-Z0-9_-]{20,}\.eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{20,}')
def build(repo,out,local=None):
    head=git(repo,'rev-parse','HEAD').decode().strip()
    if os.getenv('CF_PAGES'):
        check(os.getenv('CF_PAGES_BRANCH') in ('main','cloudflare-controle') and os.getenv('CF_PAGES_COMMIT_SHA')==head,'verkeerde branch of commit')
    check(not out.exists(),'uitvoermap bestaat al')
    tree={}
    for record in git(repo,'ls-tree','-rz',head).split(b'\0'):
        if not record:continue
        info,raw=record.split(b'\t',1);mode,kind,oid=info.decode().split()
        if mode in ('100644','100755'):tree[raw.decode()]=oid
    public=set(read('publiek.json'));edits=read('aanpassingen.json');images=read('afbeeldingen.json')
    seed=set(read('oorspronkelijk.json'))
    roots={f.split('/')[0] for f in public if '/' in f}
    added=set()
    for f in tree.keys()-public:
        if digest(f.encode('utf8')) in seed:continue
        if f.startswith('_pages/'):continue
        if skip.search(f) or not re.search(r'\.(?:html|css|js|mjs)$',f,re.I):continue
        if '/' not in f or f.split('/')[0] in roots:added.add(f)
    check(not public-tree.keys(),'ontbrekend openbaar bestand: '+str(sorted(public-tree.keys())[:5]))
    alias='pro/assets/fonts/Nunito-Variable.ttf'
    extra={'404.html','merk-hout.css','welkom-zisa.css'}
    reserved=set(images)|extra|{alias}
    check(not reserved&tree.keys(),'bronbestand botst met extra Pages-bestand')
    check(not set(tree)&{'_worker.js','_routes.json','_redirects','_headers','wrangler.toml','wrangler.json','wrangler.jsonc'} and not any(x.startswith('functions/') for x in tree),'onverwachte Pages-configuratie of functie')
    files=public|added|reserved
    check(len(files)<=20000 and len(set(f.casefold() for f in files))==len(files),'aantal bestanden of dubbele namen')
    out.mkdir()
    def write(f,b):
        check(all(x not in ('','.','..') for x in f.split('/')) and not re.search(r'[:\\\x00-\x1f]',f),'onveilig pad')
        dest=out/f
        check(len(b)<=LIMIT and not b.startswith(b'version https://git-lfs.github.com/spec/'),'grootte of Git LFS: '+f)
        if b'\0' not in b:
            check(not secret.search(b) and not re.search(rb'zisa-(?:tools-)?proef-b824f6|/kijkproef/|/proef/|@example.invalid',b),'geheim of proefcode: '+f)
        dest.parent.mkdir(exist_ok=True,parents=True)
        with dest.open('xb') as stream:stream.write(b)
    with sp.Popen(['git','cat-file','--batch'],cwd=repo,stdin=sp.PIPE,stdout=sp.PIPE) as proc:
        try:
            for f in sorted(public|added):
                oid=tree[f].encode()
                proc.stdin.write(oid+b'\n');proc.stdin.flush()
                obj,kind,size=proc.stdout.readline().split()
                check(obj==oid and kind==b'blob' and int(size)<=LIMIT,'Git-bestand: '+f)
                data=proc.stdout.read(int(size));check(proc.stdout.read(1)==b'\n','onvolledig bestand')
                write(f,patch(f,data,edits[f]) if f in edits else data)
        finally:proc.stdin.close()
    check(proc.returncode==0,'Git-leesfout')
    write(alias,(out/'assets/fonts/Nunito-Variable.ttf').read_bytes())
    for f in extra:write(f,(CONFIG/f).read_bytes())
    def asset(f):
        url,sha=images[f]
        parsed=urllib.parse.urlsplit(url)
        check(parsed.scheme=='https' and parsed.netloc in {'zisa-startprenten.pages.dev','zisa-speelprenten.pages.dev'},'onverwachte host')
        if local is None:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'ZisaTools-PagesBuild/1.0 (+https://tools.jufzisa.be)'}),timeout=30) as resp:
                check(resp.url==url,'onverwachte omleiding')
                data=resp.read(LIMIT+1)
        else:data=(local/f).read_bytes()
        check(digest(data)==sha,'afbeelding gewijzigd: '+f)
        write(f,data)
    with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(asset,images))
    check(sum(1 for f in out.rglob('*') if f.is_file())==len(files),'onvolledige uitvoer')
    print(head,len(files),'bestanden;',len(added),'nieuwe webbestanden')
if __name__=='__main__':
    root=CONFIG.parent
    build(root,root/'zisa-public')



