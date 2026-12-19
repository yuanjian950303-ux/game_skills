"""Read pinned upstream material. No automatic plugin activation."""
from pathlib import Path
import argparse, hashlib, json, re, subprocess, sys, tempfile

SKILL = Path(__file__).resolve().parents[1]
ROOT = SKILL.parent / "upstream"
if SKILL.parent.name == "skills" and not ROOT.exists():
    ROOT = SKILL.parent.parent / ".cache" / "upstream"
FILE = SKILL / "references/upstream.lock.json"
LOCK = json.loads(FILE.read_text())

def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], text=True).strip()

def location(spec):
    base = ROOT / spec["repo"]
    return base.with_name(base.name + "-" + spec["commit"]) if spec.get("cached") else base

def read(path, sha):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f"缺失或非常规文件 {path}")
    data = path.read_bytes()
    if hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest() != sha:
        raise ValueError(f"文件与锁定内容不同 {path}")
    return data

def entries(key, spec, repo, verify=False):
    if not (repo / ".git").is_dir():
        raise ValueError(f"{key} 缺失，可执行 route.py restore {key}")
    if git(repo, "rev-parse", "HEAD") != spec["commit"]:
        raise ValueError(f"{key} 与锁定版本不同，请先核查改动")
    tree = git(repo, "ls-tree", "-rz", "HEAD", "--", *spec["paths"], "SKILL.md", "README.md")
    files = {}
    result = {}
    required = set(spec.get("requires", []))
    for line in tree.rstrip("\0").split("\0"):
        meta, rel = line.split("\t", 1)
        path, sha = repo / rel, meta.split()[-1]
        files[rel] = sha
        if verify:
            read(path, sha)
        if key == "mcp":
            if rel != "README.md": continue
            name = "guide"
        elif rel == "SKILL.md":
            name = "sprite-gen"
        elif rel.endswith("/SKILL.md"):
            p = Path(rel).parent
            if "references" in p.parts or p.name in ("router","game-studio"): continue
            name = p.name.rstrip("~")
        else: continue
        alias = key + "/" + name
        if alias in result: raise ValueError("重复路由 " + alias)
        result[alias] = (path, sha)
        if verify:
            for ref in re.findall(r'\[[^\]\n]*\]\(([^)#\s]+)', path.read_text()):
                if ":" not in ref and not ref.startswith("/") and Path(ref).suffix:
                    required.add(str((path.parent / ref).resolve().relative_to(repo.resolve())))
    if not result: raise ValueError("无可用入口 " + key)
    if verify and required - files.keys():
        raise ValueError(f"锁定范围缺少依赖 {sorted(required - files.keys())[:5]}")
    return result

def restore(key, spec):
    path = location(spec)
    if path.exists() or path.is_symlink():
        if path.is_symlink() or not (path / ".git").is_dir() or git(path,"rev-parse","HEAD") != spec["commit"]:
            raise ValueError(f"目录冲突，未覆盖 {path}")
        missing = set(spec["paths"]) - set(git(path,"sparse-checkout","list").splitlines())
        if missing:
            if git(path,"status","--porcelain"):
                raise ValueError(f"有本地改动，未扩展检出 {path}")
            git(path,"sparse-checkout","add",*sorted(missing))
        entries(key, spec, path, True)
        print(key, "已补齐" if missing else "已校验，跳过")
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as tmp:
        git(tmp, "init", "-q")
        git(tmp, "remote", "add", "origin", "https://github.com/"+spec["repo"]+".git")
        git(tmp, "config", "remote.origin.promisor", "true")
        git(tmp, "config", "remote.origin.partialclonefilter", "blob:none")
        git(tmp, "fetch", "-q", "--depth=1", "--filter=blob:none", "origin", spec["commit"])
        git(tmp, "sparse-checkout", "set", "--cone", "--skip-checks", *spec["paths"])
        git(tmp, "checkout", "-q", "--detach", spec["commit"])
        entries(key, spec, Path(tmp), True)
        Path(tmp).rename(path)
    print("ready", path, file=sys.stderr)

def switch(key, revision=None):
    old = LOCK[key]
    if revision:
        if not re.fullmatch("[0-9a-f]{40}", revision):
            raise ValueError("请指定完整的 40 位提交 SHA")
        if revision == old["commit"]:
            return restore(key, old)
        target = dict(commit=revision, cached=True)
    else:
        if "previous" not in old: raise ValueError("无上个版本")
        target = old["previous"]
    new = dict(old, **target, previous=dict(commit=old["commit"], cached=old.get("cached",False)))
    restore(key, new)
    if revision:
        before = entries(key, old, location(old))
        after = entries(key, new, location(new))
        if before.keys() - after.keys():
            raise ValueError(f"升级将移除入口，未切换 {sorted(before.keys()-after.keys())}")
    with tempfile.TemporaryDirectory(dir=FILE.parent) as tmp:
        output = Path(tmp) / FILE.name
        output.write_text(json.dumps({**LOCK,key:new},indent=2)+"\n")
        if json.loads(FILE.read_text()) != LOCK: raise ValueError("锁文件已变化，请重试")
        output.replace(FILE)
    print(key, old["commit"], "->", new["commit"])

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["list","read","check","restore","update","rollback","path"])
    parser.add_argument("names",nargs="*")
    args = parser.parse_args()
    action, names = args.action, args.names
    if action in ("update","rollback"):
        if len(names) != (2 if action=="update" else 1): parser.error("update KEY SHA / rollback KEY")
        return switch(*names)
    if not names and action not in ("list","check"): parser.error("缺少目标")
    failed = False
    for name in names or LOCK:
        try:
            key = name.split("/")[0] if action in ("read","path") else name
            spec = LOCK[key]
            repo = location(spec)
            if action=="read" and not repo.exists() and not repo.is_symlink():
                restore(key,spec)
            if action=="restore":
                restore(key,spec)
                continue
            if action=="list" and not names and not repo.exists():
                print(key, "未下载",file=sys.stderr)
                continue
            items = entries(key,spec,repo,action=="check")
            if action=="check": print(key,len(items),spec["commit"][:10],"OK")
            elif action=="list": print(*sorted(items),sep="\n")
            else:
                path,sha = items[name]
                text = read(path,sha).decode("utf-8")
                if action=="path": print(path.parent)
                else:
                    url = f"https://github.com/{spec['repo']}/blob/{spec['commit']}/{path.relative_to(repo).as_posix()}"
                    print(f"--- {name} · {path} · {url} ---\n",text,sep="")
        except (KeyError,ValueError,OSError,subprocess.CalledProcessError) as error:
            print(name,error,file=sys.stderr)
            failed = True
    return int(failed)

if __name__ == "__main__":
    try: sys.exit(main())
    except (KeyError, ValueError, OSError, subprocess.CalledProcessError) as e:
        sys.exit(f"路由失败 {e}")
