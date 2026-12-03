---
title: 给三台设备换 Surge 订阅，同时保留家庭分流规则
date: 2026-12-03 22:29:47
updated: 2026-12-03 22:29:47
categories:
  - 网络
tags:
  - Surge
  - macOS
  - iOS
  - Tailscale
  - Python
description: 记录 Mac mini、MacBook 和 iPhone 的 Surge 配置重构，附换订阅命令、完整源码、真机验证和回退方法。
cover: /images/network-rebuild.svg
article:
  ai_label: generated
---

这次排查 ChatGPT 连接故障时，我把 Mac mini 上的节点和服务商的新订阅对了一遍，发现 **212 个同名节点换了入口**。光看节点列表，很容易以为订阅还是好的。直接把服务商的新配置设成主配置，又会丢掉家里的下载直连、DNS 和两台移动设备的回家路径。

我把三台设备的主配置留在自己手里，只更新服务商负责的数据。现在换服务商时，在 MacBook 上运行一次 `apply --link --keep-rules`，输入新链接，工具就会保留已有网关分类规则、替换节点和入口映射，并为 iPhone 生成一份本地快照。下文附可执行文件和完整源码。

<!-- more -->

## 三台设备各自管什么

家里的 UniFi、WireGuard、DNS 和 Mac mini 网关沿用此前的部署。这次重新整理的是 Surge 在网关和两个客户端上如何选节点、如何把 ChatGPT 送回家。[家庭网络改造实录](/2026/10/18/network-rebuild/)

| 设备及主配置 | 通用境外流量 | ChatGPT |
| --- | --- | --- |
| Mac mini · `HomeSplit-TAG` | TAG 节点按香港 → 日本 → 美国 → 新加坡依次故障切换 | 网关普通 OpenAI 请求在美国组内切换。带客户端专属标记的请求固定走费城 |
| MacBook Air · `HOME-MAC` | 按同一地区顺序使用节点 | 命中 `ChatGPT-HomeMini`，经回家通道访问网关，带上 `ChatGPT-Home-Air` 标记 |
| iPhone Air · `HOME-PONTE` | 从手机的本地订阅快照中选节点 | 同样转给网关，标记为 `ChatGPT-Home-iPhone` |

所以，**Google 能打开而两台客户端的 ChatGPT 同时失败时，我先在网关测费城节点**。普通代理可以自动换地区，固定到费城的两条设备规则会继续使用指定节点。如果只有手机离开 Wi-Fi 后访问不了 ChatGPT，我先用蜂窝网络访问一个家庭服务，同时看 Mac mini 是否收到了手机标记。这样能把回家通道故障与订阅故障分开。

## 哪些内容一起改，哪些按设备维护

服务商提供的 Surge 文件里有节点参数 `[Proxy]`、节点入口映射 `[Host]`，还可能带一整套 `[Rule]`。我从**同一次下载**提取节点和入口映射。Mac mini 可以采用新订阅的规则，也可以继续使用之前的供应商规则。后者适合换服务商时沿用家里已有的策略组名称。

本地共用的内容拆成了五份 Surge 分离配置。规则通过 `#!include` 在原位置展开，仍按原来的先后次序匹配。[Surge 配置文件格式](https://manual.nssurge.com/profile/format.html)

| 文件 | 维护内容 |
| --- | --- |
| `Downloads-Direct.dconf` | 下载设备、下载器进程和具体 Tracker 域名的直连规则，三台共用 |
| `Media-Direct.dconf` | 种子索引站和 Tracker 关键词的直连规则，三台共用 |
| `Roaming-LAN.dconf` | MacBook 和 iPhone 共用的家庭域名分流 |
| `Roaming-Routing.dconf` | 两个客户端的策略组、境外故障切换和 ChatGPT 回家规则 |
| `Gateway-Services.dconf` | 网关自己的分类策略组、Steam、广告、OpenAI 和境外 DNS 规则 |

拆开前两份文件有个实际原因。Mac mini 上 `mikanani.me` 主域有一条例外，它排在下载设备和下载进程规则之后、索引站后缀直连规则之前。把所有直连规则一次性提到顶部，会改变这个域名的出口。拆分后，我逐段展开三份主配置，与修改前的有效配置逐行核对，内容和顺序均一致。

MacBook 和 iPhone 通过 iCloud 共享客户端文件，Mac mini 在本机配置目录保留网关运行所需的副本。手机另用一份只含 `[Proxy]` 和 `[Host]` 的本地快照。两台客户端的 DNS、Host 覆盖、Tailscale 和监听参数仍放在各自的主配置中。

## 实际换一次订阅

{% asset_link surge-subscription.pyz 下载单文件命令行工具 surge-subscription.pyz %}

下面的命令在 MacBook 的下载目录运行。这个工具按本文的部署编写，需要 Python 3.9 或更高版本、Swift 命令行工具、两台 Mac 上的 Surge、可用的 iCloud，以及能免交互登录网关的 SSH 别名 `macmini`。在其他环境复用时，先核对源码中的配置名、目录和 HTTP 代理端口 `6152`。

```sh
cd ~/Downloads

# 先预览。订阅链接在提示出现后粘贴，输入时隐藏。
python3 surge-subscription.pyz preview --link --keep-rules

# 换服务商，沿用目前的网关分类规则。
python3 surge-subscription.pyz apply --link --keep-rules
```

| 手头的情况 | 命令 |
| --- | --- |
| 原链接续费，或者节点入口又变了 | `python3 surge-subscription.pyz refresh` |
| 新链接继续使用服务商提供的整套规则 | `python3 surge-subscription.pyz apply --link` |
| 拿到的是完整 Surge 文件，想沿用原规则 | `python3 surge-subscription.pyz apply "./新订阅.conf" --keep-rules` |
| 费城已下线，并且接受在美国节点间自动切换 | `python3 surge-subscription.pyz apply --link --keep-rules --us-node OpenAI-Failover` |
| 要撤销上一次部署 | `python3 surge-subscription.pyz rollback` |

工具要求候选订阅同时包含完整的 `[Proxy]` 和 `[Host]`，并检查四个地区都有候选。新节点改名、地区过滤失效或固定节点消失时，预演阶段会报出问题。如果要继续固定出口，`--us-node` 也可接受订阅里符合美国地区标记的具体节点名。

两台 Mac 的原生关联缓存已经与新下载内容一致时，可以继续使用远程关联。新链接尚未进入 Surge 缓存，或者缓存已过期时，命令会使用本次校验过的版本快照并记住链接，以后运行 `refresh` 即可重新取数。只导入本地文件时，下一次要提供更新后的文件或订阅链接。手工刷新远程关联时，Mac 上对应的菜单是「立即更新关联配置」。

## 如何判断更新成功

命令先在临时目录校验完整的三份配置。应用时先备份入口，把 iPhone 需要的快照传到 iCloud，确认上传后再切换入口。对正在运行目标配置的两台 Mac，工具比对实际加载的节点参数和地址映射，并通过本机 Surge HTTP 代理检查 Google 的 `204` 和 ChatGPT 的美国出口。部署或检测失败会尝试回退；入口在此期间已经被人工编辑时，会提示冲突。

这次用现有订阅预演，得到 **229 个节点、30 条入口映射**，其中香港 8 个、日本 17 个、美国 33 个、新加坡 5 个。重建的 iPhone 节点快照与当时使用的快照逐字节一致。完整应用、重复更新、费城节点缺失、网关超时、客户端重载失败及回退，则在隔离环境里演练。

手机还要多验一步。iCloud 上传成功后，在 iPhone 上重新加载 `HOME-PONTE`，用 Safari 访问 ChatGPT 的检测页，附一个新的查询参数，再按时间去网关查记录。命令行从网关发出的带手机标记的探测只覆盖代理链的一部分。[ChatGPT 出口检测](https://chatgpt.com/cdn-cgi/trace)

12 月 3 日 20:56，我从 iPhone Safari 访问 `www.chatgpt.com`。网关随后新增两笔连接，均命中 `USER-AGENT ChatGPT-Home-iPhone`，最终策略是美国费城；手机页面同一时段返回 `loc=US`。这次确认了真实请求的出口。要进一步确认手机已经读入拆分后的文件，还需在手机的规则详情中看到 `Roaming-Routing.dconf`；那一项当时未能直接读取。

回退会恢复原主配置及本地记录的订阅来源。若服务商已经撤销旧凭据，还需要一份有效订阅才能恢复外网访问。备份路径会在部署时输出，备份中含实际配置和认证材料，留在本机。

## 下载、核对与查看源码

可执行包的 SHA-256 为 `4f82f9152ba4a43d10e157e5b53eee4711cb2c390e6e64c0919bad8800dbb85e`。也可以在本机直接解包阅读：

```sh
shasum -a 256 surge-subscription.pyz
python3 -m zipfile -e surge-subscription.pyz surge-subscription-src
```

如果只想更新网关上的两份直连清单，或单独核对两台 Mac 的节点，也可使用独立工具。压缩包内有三份脚本，解压后放在同一个目录运行。{% asset_link surge-maintenance-scripts.zip 下载三份独立维护脚本 %}

## 脚本全文

前五个文件来自本页提供的可执行包，按文件名展开即可查看。辅助脚本包中的 `准备iPhone订阅快照.py` 与可执行包中的同名文件逐字节一致。最后两项是单独运行的核对和同步工具。

<details>
<summary>__main__.py · 打开单文件工具</summary>

<pre><code>"""Extract bundled Python modules so both local and SSH workers can read their sources."""
import os
from pathlib import Path
import runpy
import sys
import tempfile
import zipfile

sys.dont_write_bytecode = True
os.umask(0o077)
names = ("main.py", "_surge_plan.py", "_surge_deploy.py", "准备iPhone订阅快照.py")
with tempfile.TemporaryDirectory(prefix="surge-subscription-") as folder:
    directory = Path(folder)
    with zipfile.ZipFile(sys.argv[0]) as archive:
        for name in names:
            (directory / name).write_bytes(archive.read(name))
    sys.path.insert(0, folder)
    runpy.run_path(str(directory/"main.py"), run_name="__main__")
</code></pre>

</details>

<details>
<summary>main.py · 解析参数、安排更新并记录回退点</summary>

<pre><code>#!/usr/bin/env python3
"""在 MacBook 上预演、部署或回退 Surge 订阅。"""
import argparse
import contextlib
import csv
import fcntl
import getpass
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile
import time
from urllib import request
from urllib.error import URLError

sys.dont_write_bytecode = True
import _surge_plan as plan
from _surge_deploy import CLI

HERE = Path(__file__).resolve().parent
SCOPES = {"gateway": [plan.GATEWAY], "clients": [plan.MAC, plan.PHONE]}
STATE = (Path(os.environ["XDG_STATE_HOME"]) / "surge-subscription" if os.getenv("XDG_STATE_HOME")
         else Path.home() / ".codex/task-archives/projects/surge-subscription")
MAX_BYTES = 32 * 1024 * 1024


class Failure(Exception):
    pass


def backend(scope, op, **arguments):
    worker = HERE / "_surge_deploy.py"
    cmd = [sys.executable, str(worker)]
    if scope == "gateway":
        cmd = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", "macmini",
               shlex.join(["python3", "-c", worker.read_text()])]
    response = subprocess.run(cmd, input=json.dumps(dict(scope=scope, op=op, **arguments)).encode(),
                              capture_output=True, timeout=240)
    if response.returncode:
        raise Failure(f"{scope} 部署助手无法连接或运行。")
    try:
        data = json.loads(response.stdout)
    except (ValueError, UnicodeError):
        raise Failure(f"{scope} 返回的数据无法读取。") from None
    if not data.get("ok"):
        raise Failure(f"{scope}：{data.get('error', '请求失败')}")
    return data


def read_files(scope, names):
    return backend(scope, "read", names=list(names))["files"]


def wait_uploaded(names):
    if not names:
        return
    deadline = time.monotonic() + 240
    while True:
        if backend("clients", "upload", names=list(names))["uploaded"]:
            return
        if time.monotonic() &gt;= deadline:
            raise Failure("iCloud 尚未确认上传完成。请检查 iCloud 后重试。")
        time.sleep(4)


class SecureRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not plan._source_is_url(newurl):
            raise Failure("订阅下载重定向到了不支持的地址。")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url):
    if not plan._source_is_url(url):
        raise Failure("请提供 HTTPS Surge 订阅链接。")
    opener = request.build_opener(SecureRedirect())
    with opener.open(request.Request(url, headers={"User-Agent": "Surge Mac"}), timeout=30) as resp:
        content = resp.read(MAX_BYTES + 1)
    if len(content) &gt; MAX_BYTES:
        raise Failure("订阅超过 32 MiB。")
    return content.decode("utf-8-sig")


def old_rule_text(gateway):
    source = plan.gateway_rule_source(gateway)
    name = (".managed/" + hashlib.md5(source.encode()).hexdigest() + ".conf"
            if plan._source_is_url(source) else source)
    data = read_files("gateway", [name])[name]
    if not data:
        raise Failure("找不到原供应商的规则文件。请提供带 [Rule] 的新订阅，或恢复旧规则缓存。")
    return data


def saved_source():
    path = STATE / "source.json"
    return read_state(path) if path.is_file() else {}


def live_link_ready(url, source, keep_rules):
    name = ".managed/" + hashlib.md5(url.encode()).hexdigest() + ".conf"
    provider = plan.parse_sections(source)
    for scope in SCOPES:
        cached = read_files(scope, [name])[name]
        if not cached:
            return False
        parsed = plan.parse_sections(cached)
        for section in ("Proxy", "Host"):
            try:
                old = normalized(plan.snapshot_entries(parsed, section))
            except plan.Invalid:
                return False
            if old != normalized(plan.snapshot_entries(provider, section)):
                return False
        if scope == "gateway" and not keep_rules and parsed.get("Rule") != provider.get("Rule"):
            return False
    return True


def prepared_input(args, originals):
    if args.file:
        if args.file.stat().st_size &gt; MAX_BYTES:
            raise Failure("订阅超过 32 MiB。")
        return args.file.read_text(encoding="utf-8-sig"), None
    if args.link:
        url = (getpass.getpass("粘贴新的 HTTPS 订阅链接（输入隐藏）：") if sys.stdin.isatty()
               else sys.stdin.readline()).strip()
    else:
        lines, blocks = plan._locations(originals[plan.MAC])
        url = plan._node_sources(lines, blocks)[2]
        if not plan._source_is_url(url):
            saved = saved_source()
            if saved.get("nodes") != url or not saved.get("url"):
                raise Failure("当前快照没有已记录的订阅链接。请提供新文件，或用 --link 粘贴服务商链接。")
            url = saved["url"]
    return fetch(url), url


def changes(original, new):
    return {k: {"old": original.get(k), "new": v} for k, v in new.items()}


def referenced_assets(mains, names, assets):
    refs = {line.strip().split(None, 1)[1] for n in names for line in mains[n].splitlines()
            if line.strip().startswith("#!include ")}
    return {k: v for k, v in assets.items() if k in refs}


def plan_update(args):
    originals = {}
    for scope, names in SCOPES.items():
        originals.update(read_files(scope, names))
    if not all(originals.values()):
        raise Failure("找不到三份在用入口，请检查配置目录。")
    source, url = prepared_input(args, originals)
    if getattr(args, "inherit_options", False):
        previous = saved_source()
        if previous.get("url") == url:
            args.keep_rules = bool(previous.get("keep_rules"))
            args.snapshot = bool(previous.get("snapshot"))
    old_rules = old_rule_text(originals[plan.GATEWAY]) if args.keep_rules else None
    params = dict(pin=args.us_node, preserve_rules=args.keep_rules, old_rules=old_rules)
    offline, assets = plan.build(originals, source, **params)
    linked = url if url and not args.snapshot and live_link_ready(url, source, args.keep_rules) else None
    if url and not linked and not args.snapshot:
        print("Surge 原生关联缓存尚未就绪或已过期，将使用校验后的快照；以后可用 refresh 更新。")
    mains = plan.build(originals, source, url=linked, **params)[0] if linked else offline
    candidate = {k: plan.snapshot_entries(plan.parse_sections(source), k) for k in ("Proxy", "Host")}
    packages = {}
    print("Mac 订阅方式：" + ("Surge 远程关联；iPhone 使用版本快照" if linked else "三台设备均使用本次导入的版本快照"))
    for scope, names in SCOPES.items():
        groupfile = "Gateway-Services.dconf" if scope == "gateway" else "Roaming-Routing.dconf"
        groups = read_files(scope, [groupfile])[groupfile]
        if not groups:
            raise Failure(f"未找到 {groupfile}。")
        counts = plan._helpers["region_counts"](groups, candidate["Proxy"])
        verify_assets = referenced_assets(offline, names, assets)
        current_assets = read_files(scope, verify_assets)
        for n, value in current_assets.items():
            if value is not None and value != assets[n]:
                raise Failure("已有同名版本文件内容不同，请核对配置目录。")
        check_files = changes(current_assets, verify_assets) | changes(originals, {n: offline[n] for n in names})
        try:
            backend(scope, "validate", files=check_files, checks=names)
        except Failure as exc:
            raise Failure(f"{exc} 候选未通过；若新供应商使用其他分类组，可试 --keep-rules。") from None
        needed = referenced_assets(mains, names, assets)
        packages[scope] = {"mains": changes(originals, {n: mains[n] for n in names}),
                           "assets": changes(current_assets, needed)}
        print(scope, " / ".join(f"{k} {v}" for k, v in counts.items()), "｜主配置校验通过")
    print(f"候选包含 {len(candidate['Proxy'])} 个节点、{len(candidate['Host'])} 条入口映射。")
    print("网关使用" + ("之前的供应商规则快照。" if args.keep_rules else "新订阅的规则。"))
    _, _, node_source = plan._node_sources(*plan._locations(mains[plan.MAC]))
    record = {"url": url, "nodes": node_source, "keep_rules": args.keep_rules,
              "snapshot": args.snapshot} if url else {}
    return packages, candidate, record


def run_target(scope, argv):
    if scope == "gateway":
        argv = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=8", "macmini", shlex.join(argv)]
    proc = subprocess.run(argv, capture_output=True, timeout=25)
    if proc.returncode:
        raise Failure(f"{scope} 的运行或网络检测失败。")
    return proc.stdout.decode()


def normalized(data):
    return {k: tuple(next(csv.reader([v.partition("=")[2].strip()], skipinitialspace=True)))
            for k, v in data.items()}


def verify(scope, candidate):
    names = SCOPES[scope]
    info = backend(scope, "read", names=names)
    if info["active"] != Path(names[0]).stem:
        print(f"{scope} 已校验磁盘配置；该配置未运行，跳过实际出口验证。")
        return
    own = plan.parse_sections(info["files"][names[0]])
    for section in ("Proxy", "Host"):
        text = run_target(scope, [CLI, "profile", "section", "get", section])
        actual = normalized(plan.snapshot_entries({section: text.splitlines()}, section))
        expected = normalized(candidate[section])
        local = {line.partition("=")[0].strip() for line in own[section]
                 if "=" in line and not line.lstrip().startswith(("#", ";", "//"))}
        if any(actual.get(k) != v for k, v in expected.items()) or actual.keys()-expected.keys()-local:
            raise Failure(f"{scope} 实际加载的 [{section}] 与候选不一致。远程缓存未更新时可用 --snapshot 重试。")
    curl = ["curl", "--silent", "--show-error", "--fail", "--max-time", "14", "--noproxy", "",
            "--proxy", "http://127.0.0.1:6152"]
    google = run_target(scope, curl + ["--output", "/dev/null", "--write-out", "%{http_code}",
                                     "https://www.google.com/generate_204"])
    if google.strip() != "204":
        raise Failure(f"{scope} 通用代理未通过 Google 204 检测。")
    if scope == "gateway":
        curl.extend(["--proxy-header", "User-Agent: ChatGPT-Home-iPhone"])
    trace = run_target(scope, curl + ["https://chatgpt.com/cdn-cgi/trace"])
    if "loc=US" not in trace.splitlines():
        raise Failure(f"{scope} 的 ChatGPT 探测未获得美国出口。")
    print(f"{scope} 节点和地址映射一致，Google 返回 204，ChatGPT 返回 US。")


def verify_retry(scope, candidate):
    for delay in (0, 2, 4):
        if delay:
            time.sleep(delay)
        try:
            verify(scope, candidate)
            return
        except Failure:
            if delay == 4:
                raise


def save(path, state):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        stream.write(json.dumps(state, ensure_ascii=False).encode())
        stream.flush()
        os.fsync(stream.fileno())
    os.replace(stream.name, path)


def journals():
    return sorted(STATE.glob("*/transaction.json"), reverse=True)


def read_state(path):
    return json.loads(path.read_text())


def restore(path, state, *, automatic=False):
    if not automatic:
        for scope in state["started"]:
            pairs = state["packages"][scope]["mains"]
            actual = read_files(scope, pairs)
            if any(actual[n] not in (p["old"], p["new"]) for n, p in pairs.items()):
                raise Failure(f"{scope} 入口在部署后已有其他修改。请先核对差异。")
    source = state["source"]
    if saved_source() not in (source["new"], source["old"]):
        raise Failure("已记录的订阅来源有其他变更，请核对回退记录。")
    # Versioned dependencies can still be referenced by an offline phone.
    failures = []
    for scope in reversed(state["started"]):
        reverse = {n: {"old": p["new"], "new": p["old"]}
                   for n, p in state["packages"][scope]["mains"].items() if p["new"] != p["old"]}
        if not reverse:
            continue
        try:
            backend(scope, "restore", files=reverse, checks=list(reverse))
        except (Failure, OSError, subprocess.SubprocessError) as exc:
            failures.append(scope)
    if not failures:
        save(STATE/"source.json", source["old"])
    state["status"] = "rollback-needed" if failures else ("aborted" if automatic else "rolled-back")
    save(path, state)
    if failures:
        raise Failure("部分入口未能恢复：" + ", ".join(failures) + "。解决连接或文件冲突后重新运行 rollback。")
    print("已恢复本次变更前的入口，版本文件留存供已离线的设备使用。")


def apply(packages, candidate, record):
    previous = journals()
    if previous and read_state(previous[0])["status"] in ("applying", "rollback-needed"):
        raise Failure("有一次未结束的部署。请先运行 rollback 恢复。")
    changed = any(p["old"] != p["new"] for bundle in packages.values()
                  for block in bundle.values() for p in block.values())
    if not changed and record == saved_source():
        for scope in SCOPES:
            verify_retry(scope, candidate)
        wait_uploaded(list(packages["clients"]["assets"]) + SCOPES["clients"])
        print("配置已一致。")
        return
    folder = Path(tempfile.mkdtemp(prefix=f"{time.time_ns():020d}-", dir=STATE))
    path = folder/"transaction.json"
    state = {"status": "applying", "started": [], "packages": packages,
             "source": {"old": saved_source(), "new": record}}
    save(path, state)
    print("本次回退记录：", folder, flush=True)
    try:
        # Upload detached files before publishing the iPhone entry that references them.
        assets = packages["clients"]["assets"]
        if assets:
            backend("clients", "install", files=assets, checks=[])
            wait_uploaded(assets)
        for scope, names in SCOPES.items():
            pkg = packages[scope]
            files = pkg["mains"] if scope == "clients" else pkg["assets"] | pkg["mains"]
            state["started"].append(scope)
            save(path, state)
            backend(scope, "install", files=files, checks=names)
            verify_retry(scope, candidate)
        wait_uploaded(SCOPES["clients"])
        save(STATE/"source.json", record)
    except BaseException:
        restore(path, state, automatic=True)
        raise
    state["status"] = "committed"
    save(path, state)
    print("已应用。iCloud 已确认上传 iPhone 入口；请在手机上重新加载 HOME-PONTE。")


@contextlib.contextmanager
def state_lock():
    STATE.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (STATE/"command.lock").open("a") as lock:
        try:
            fcntl.flock(lock.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise Failure("另一次订阅操作正在进行。") from None
        yield


def main():
    parser = argparse.ArgumentParser(description=__doc__, prog="surge-subscription")
    commands = parser.add_subparsers(dest="action", required=True)
    for name, desc in (("preview", "预览并校验三端候选"), ("apply", "备份、应用并核验")):
        cmd = commands.add_parser(name, help=desc)
        source = cmd.add_mutually_exclusive_group(required=True)
        source.add_argument("file", type=Path, nargs="?", metavar="FILE", help="本地完整 Surge 订阅文件")
        source.add_argument("--link", action="store_true", help="隐藏输入新的 HTTPS 订阅链接")
        source.add_argument("--current", action="store_true", help="重新下载 MacBook 当前的关联订阅")
        cmd.add_argument("--snapshot", action="store_true", help="链接也只用来下载，此次所有设备均使用版本快照")
        cmd.add_argument("--keep-rules", action="store_true", help="沿用原供应商的网关规则内容")
        cmd.add_argument("--us-node", help="明确指定替换两条固定节点规则，或使用 OpenAI-Failover")
    commands.add_parser("refresh", help="重新下载当前或上次保存的链接并应用")
    rollback = commands.add_parser("rollback", help="恢复上一次部署前的主配置")
    rollback.add_argument("backup", nargs="?", type=Path, help="指定本工具的备份目录")
    args = parser.parse_args()
    if args.action == "refresh":
        args = parser.parse_args(["apply", "--current"])
        args.inherit_options = True
    if args.action == "rollback":
        with state_lock():
            paths = [args.backup.expanduser()/"transaction.json"] if args.backup else journals()
            if not args.backup:
                paths = [p for p in paths if read_state(p)["status"] != "aborted"]
            if not paths or not paths[0].is_file():
                raise Failure("找不到可回退的部署记录。")
            state = read_state(paths[0])
            if state["status"] == "rolled-back":
                print("这次部署已回退。")
                return
            restore(paths[0], state)
        return
    with (state_lock() if args.action == "apply" else contextlib.nullcontext()):
        packages, candidate, record = plan_update(args)
        if args.action == "apply":
            apply(packages, candidate, record)
        else:
            for scope, pkg in packages.items():
                names = [n for n,p in pkg["mains"].items() if p["old"] != p["new"]]
                print(scope, "将更新 " + "、".join(names) if names else "入口内容一致")
            print("预览完成，未部署。")


if __name__ == "__main__":
    os.umask(0o077)
    try:
        main()
    except (plan.Invalid, Failure) as exc:
        sys.exit(str(exc))
    except (URLError, OSError, UnicodeError, ValueError, KeyError, csv.Error, subprocess.SubprocessError):
        sys.exit("无法读取订阅、连接设备或完成校验。请检查输入、SSH 及 Surge 状态。")
    except KeyboardInterrupt:
        sys.exit("操作已中断；如有未完成部署，运行 rollback。")
</code></pre>

</details>

<details>
<summary>_surge_plan.py · 从供应商订阅生成三端候选配置</summary>

<pre><code>"""Build new Surge profile texts from the installed entries and one provider export."""
import csv
import hashlib
import re
import runpy
from pathlib import Path
from urllib.parse import urlsplit


_helpers = runpy.run_path(str(Path(__file__).with_name("准备iPhone订阅快照.py")))
parse_sections = _helpers["parse_sections"]
snapshot_entries = _helpers["snapshot_entries"]
Invalid = _helpers["Invalid"]
GATEWAY = "HomeSplit-TAG.conf"
MAC = "HOME-MAC.conf"
PHONE = "HOME-PONTE.conf"
_VERSION = re.compile(r"TAG-Sub-[0-9a-f]{16}\.dconf")
_SECTION = re.compile(r"\s*\[([^\]\r\n]+)\]\s*")
_INCLUDE = re.compile(r"(\s*#!include[ \t]+)(\S+)([ \t]*)", re.I)
_TAGS = {"ChatGPT-Home-Air", "ChatGPT-Home-iPhone"}


def _source_is_url(source):
    try:
        parsed = urlsplit(source)
        return (parsed.scheme == "https" and bool(parsed.hostname)
                and not re.search(r'[\s,\x00-\x1f\x7f"\\]', source) and not parsed.fragment)
    except ValueError:
        return False


def _locations(text):
    """Retain original lines and section boundaries, including CRLF."""
    lines = text.splitlines(keepends=True)
    blocks = {}
    current = None
    for index, line in enumerate(lines):
        header = _SECTION.fullmatch(line)
        if header:
            current = header[1].strip()
            if current in blocks:
                raise Invalid("入口含重名配置段。")
            blocks[current] = []
        elif current:
            blocks[current].append(index)
    return lines, blocks


def _includes(lines, blocks, section):
    refs = []
    for index in blocks.get(section, []):
        line = lines[index].rstrip("\r\n")
        if line.lstrip().lower().startswith("#!include"):
            match = _INCLUDE.fullmatch(line)
            if not match:
                raise Invalid(f"入口 [{section}] 有无法安全识别的引用。")
            refs.append((index, match[2]))
    return refs


def _node_sources(lines, blocks):
    proxy = _includes(lines, blocks, "Proxy")
    host = _includes(lines, blocks, "Host")
    if len(proxy) != 1 or len(host) != 1 or proxy[0][1] != host[0][1]:
        raise Invalid("入口 [Proxy]、[Host] 须各自只引用同一个节点源。")
    source = proxy[0][1]
    if not (_source_is_url(source) or re.fullmatch(r"[\w.-]+\.dconf", source)):
        raise Invalid("节点源格式无法识别。")
    return proxy[0][0], host[0][0], source


def _rule_source(lines, blocks, node_source):
    found = [(index, source) for index, source in _includes(lines, blocks, "Rule")
             if source == node_source or _source_is_url(source) or _VERSION.fullmatch(source)]
    if len(found) != 1:
        raise Invalid("网关 [Rule] 中未找到唯一的供应商规则引用。")
    return found[0]


def gateway_rule_source(gateway_text):
    lines, blocks = _locations(gateway_text)
    return _rule_source(lines, blocks, _node_sources(lines, blocks)[2])[1]


def _rule_text(source, allow_body=False):
    sections = parse_sections(source)
    if allow_body and not sections:
        body = source.splitlines()
    else:
        body = sections.get("Rule", [])
    rules = []
    for line in body:
        clean = line.strip()
        if clean.startswith("#!"):
            raise Invalid("供应商规则含嵌套引用或条件指令，请提供展开后的规则。")
        if not clean or clean.startswith(("#", ";", "//")):
            continue
        kind = clean.partition(",")[0].strip().upper()
        if kind == "SCRIPT" or clean.startswith("["):
            raise Invalid("供应商规则依赖额外脚本或配置段，请使用原网关规则。")
        if any(t in clean for t in _TAGS):
            raise Invalid("旧规则包含设备转发标记。请提供供应商自身的规则段。")
        rules.append(line)
    if not rules or not any(re.match(r"(?i)^\s*FINAL\s*,", row) for row in rules):
        raise Invalid("供应商缺少可用的 [Rule] 或 FINAL。可选择保留原供应商的规则。")
    return "[Rule]\n" + "\n".join(rules) + "\n"


def _version(text):
    return "TAG-Sub-" + hashlib.sha256(text.encode()).hexdigest()[:16] + ".dconf"


def _replace_include(line, source):
    content = line.rstrip("\r\n")
    match = _INCLUDE.fullmatch(content)
    return match[1] + source + match[3] + line[len(content):]


def _pin_rules(lines, indices, proxies, pin):
    seen = set()
    for index in indices:
        value = lines[index].rstrip("\r\n")
        if not value.lstrip().upper().startswith("USER-AGENT,"):
            continue
        try:
            row = next(csv.reader([value.strip()], skipinitialspace=True, strict=True))
        except csv.Error:
            raise Invalid("网关 USER-AGENT 规则格式不完整。") from None
        if len(row) &lt; 2 or row[1] not in _TAGS:
            continue
        if row[1] in seen or len(row) != 3:
            raise Invalid("网关设备规则结构发生变化，请先核对。")
        seen.add(row[1])
        target = pin if pin is not None else row[2]
        if target != "OpenAI-Failover" and target not in proxies:
            raise Invalid("固定节点在新订阅中缺失。请用 --us-node 指定可用美国节点，或 --us-node OpenAI-Failover。")
        if target != row[2]:
            if not re.search(r"^(🇺🇸|美国|美國)|[ ]US&#36;", target) and target != "OpenAI-Failover":
                raise Invalid("--us-node 需要美国地区节点名或 OpenAI-Failover。")
            if any(c in target for c in '\"\r\n'):
                raise Invalid("新节点名包含暂不支持的字符。")
            lines[index] = value[:len(value)-len(value.lstrip())] + 'USER-AGENT,' + row[1] + ',"' + target + '"' + lines[index][len(value):]
    if seen != _TAGS:
        raise Invalid("缺少已知的 MacBook 或 iPhone 网关转发规则。")


def build(originals, provider_text, pin=None, url=None, preserve_rules=False, old_rules=None):
    """Return entry-name-&gt;text and immutable dependency-name-&gt;text; never write files."""
    if url is not None and not _source_is_url(url):
        raise Invalid("订阅地址须为可用于 Surge 关联配置的 HTTPS 链接。")
    provider = parse_sections(provider_text.lstrip("\ufeff"))
    proxies = snapshot_entries(provider, "Proxy")
    hosts = snapshot_entries(provider, "Host")
    if any(re.match(r"(?i)^\s*external(?:\s*,|&#36;)", row.partition("=")[2])
           for row in proxies.values()):
        raise Invalid("订阅引用外部代理程序，请核对供应商节点格式。")
    nodes = "[Proxy]\n" + "\n".join(proxies.values()) + "\n\n[Host]\n" + "\n".join(hosts.values()) + "\n"
    if preserve_rules and not old_rules:
        raise Invalid("保留规则需要原供应商 [Rule] 的展开内容。")
    rules = _rule_text(old_rules if preserve_rules else provider_text, allow_body=preserve_rules)
    node_name, rules_name = _version(nodes), _version(rules)
    plans = {}
    for name in (GATEWAY, MAC, PHONE):
        if name not in originals:
            raise Invalid("缺少设备入口配置。")
        lines, blocks = _locations(originals[name])
        pi, hi, old_source = _node_sources(lines, blocks)
        if name == GATEWAY:
            ri, _ = _rule_source(lines, blocks, old_source)
            lines[ri] = _replace_include(lines[ri], rules_name if preserve_rules or not url else url)
            _pin_rules(lines, blocks["Rule"], proxies, pin)
        new_source = url if url and name != PHONE else node_name
        lines[pi] = _replace_include(lines[pi], new_source)
        lines[hi] = _replace_include(lines[hi], new_source)
        plans[name] = "".join(lines)
    return plans, {node_name: nodes, rules_name: rules}
</code></pre>

</details>

<details>
<summary>_surge_deploy.py · 在设备端校验、写入和重载</summary>

<pre><code>#!/usr/bin/env python3
"""Private JSON worker for surge subscription deployment on the two Macs."""
import contextlib
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

CLI = "/Applications/Surge.app/Contents/Applications/surge-cli"
MAINS = {"gateway": ("HomeSplit-TAG.conf",), "clients": ("HOME-MAC.conf", "HOME-PONTE.conf")}
BUNDLE = re.compile(r"TAG-Sub-[a-f0-9]{16}\.dconf\Z")
CACHE_FILE = re.compile(r"\.managed/[0-9a-f]{32}\.conf\Z")
CLOUD_ACTION = r"""
import Foundation
let env = ProcessInfo.processInfo.environment
let target = URL(fileURLWithPath: env["SURGE_UPDATE_TARGET"]!)
let fm = FileManager.default
if env["SURGE_UPDATE_OPERATION"] == "status" {
    let keys: Set&lt;URLResourceKey&gt; = [.ubiquitousItemIsUploadedKey,
        .ubiquitousItemUploadingErrorKey, .ubiquitousItemHasUnresolvedConflictsKey]
    guard let state = try? target.resourceValues(forKeys: keys),
          state.ubiquitousItemIsUploaded == true,
          state.ubiquitousItemUploadingError == nil,
          state.ubiquitousItemHasUnresolvedConflicts != true else { exit(3) }
    exit(0)
}
struct Change: Decodable { let old: String?; let new: String? }
let change = try JSONDecoder().decode(Change.self, from: FileHandle.standardInput.readDataToEndOfFile())
let old = change.old.map { Data(&#36;0.utf8) }
let new = change.new.map { Data(&#36;0.utf8) }
var result: Int32 = 1
var error: NSError?
let flags: NSFileCoordinator.WritingOptions = new == nil ? .forDeleting : .forReplacing
NSFileCoordinator().coordinate(writingItemAt: target, options: flags, error: &amp;error) { url in
    do {
        guard (try? fm.destinationOfSymbolicLink(atPath: url.path)) == nil else { return }
        let actual = fm.fileExists(atPath: url.path) ? try Data(contentsOf: url) : nil
        guard actual == old else { result = 4; return }
        if let data = new { try data.write(to: url, options: .atomic) }
        else if actual != nil { try fm.removeItem(at: url) }
        result = 0
    } catch { result = 1 }
}
exit(error == nil ? result : 1)
"""


class Failure(Exception):
    """Safe message for the calling CLI."""


def read(path):
    if path.is_symlink():
        raise Failure("配置文件为符号链接，请检查路径。")
    try:
        return path.read_bytes().decode("utf-8")
    except FileNotFoundError:
        return None


def call(args, timeout=40):
    result = subprocess.run([CLI, *args], capture_output=True, timeout=timeout)
    if result.returncode:
        raise Failure("Surge 执行失败（" + args[0] + "）。")
    return result.stdout.decode("utf-8")


def active():
    try:
        info = call(["profile", "current"], timeout=8).strip()
    except Failure:
        return None
    prefix = "Current Profile: "
    return info[len(prefix):].strip() if info.startswith(prefix) else None


def check_name(name, scope, *, readonly=False):
    if readonly and isinstance(name, str) and CACHE_FILE.fullmatch(name):
        return
    if not isinstance(name, str) or not name or name != Path(name).name:
        raise Failure("不支持的配置路径。")
    if name in MAINS[scope] or BUNDLE.fullmatch(name):
        return
    if readonly and name.endswith(".dconf") and not name.startswith(".") and not any(ord(c) &lt; 32 for c in name):
        return
    raise Failure("文件不在当前部署范围内。")


@contextlib.contextmanager
def lock(directory, writing):
    fd = os.open(directory, os.O_RDONLY)
    try:
        mode = fcntl.LOCK_EX if writing else fcntl.LOCK_SH
        try:
            fcntl.flock(fd, mode | fcntl.LOCK_NB)
        except BlockingIOError:
            raise Failure("另一个订阅操作正在运行，请稍后重试。") from None
        yield
    finally:
        os.close(fd)


def cloud_status(path):
    run = subprocess.run(["/usr/bin/swift", "-e", CLOUD_ACTION], capture_output=True, timeout=30,
                         env={**os.environ, "SURGE_UPDATE_TARGET": str(path), "SURGE_UPDATE_OPERATION": "status"})
    if run.returncode not in (0, 3):
        raise Failure("无法读取 iCloud 上传状态。")
    return run.returncode == 0


def update(scope, path, old, new):
    if read(path) != old:
        raise Failure("配置已被其他操作修改。")
    if scope == "clients":
        result = subprocess.run(["/usr/bin/swift", "-e", CLOUD_ACTION],
                                env={**os.environ, "SURGE_UPDATE_TARGET": str(path), "SURGE_UPDATE_OPERATION": "write"},
                                input=json.dumps({"old": old, "new": new}).encode(),
                                capture_output=True, timeout=45)
        if result.returncode:
            raise Failure("iCloud 协调写入失败，或配置已被其他操作修改。")
    elif new is None:
        path.unlink()
    else:
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as staged:
            tmp = Path(staged.name)
            try:
                staged.write(new.encode())
                staged.flush()
                os.fsync(staged.fileno())
                if read(path) != old:
                    raise Failure("配置已被其他操作修改。")
                os.replace(tmp, path)
            finally:
                tmp.unlink(missing_ok=True)


def validate(directory, changes, checks):
    if not checks:
        return
    with tempfile.TemporaryDirectory(prefix="surge-renew-check-") as folder:
        stage = Path(folder)
        for item in directory.iterdir():
            if item.name not in changes and item.suffix in (".conf", ".dconf", ".sgmodule") and item.is_file():
                if item.is_symlink():
                    raise Failure("校验目录含有符号链接，请检查配置依赖。")
                shutil.copyfile(item, stage/item.name)
        cache = directory/".managed"
        if cache.is_dir():
            shutil.copytree(cache, stage/".managed")
        for name, pair in changes.items():
            if pair["new"] is not None:
                (stage/name).write_bytes(pair["new"].encode())
        for name in checks:
            call(["--check", str(stage/name)])


def install(directory, scope, changes, checks):
    initial = {name: read(directory/name) for name in changes}
    for name, pair in changes.items():
        if initial[name] not in (pair["old"], pair["new"]):
            raise Failure("配置与读取时不同，请重新预览。")
    validate(directory, changes, checks)
    current = active()
    main = (current + ".conf") if current else None
    # New content-addressed assets precede entries. Deletions follow entries.
    sequence = sorted(changes, key=lambda n: (changes[n]["new"] is None, n in MAINS[scope]))
    applied = []
    needs_reload = main in checks and main in MAINS[scope]
    reloaded = False
    try:
        for name in sequence:
            old, new = initial[name], changes[name]["new"]
            if old == new:
                if read(directory/name) != old:
                    raise Failure("配置在部署期间发生变化。")
                continue
            try:
                update(scope, directory/name, old, new)
            except Exception:
                # The file coordinator may have committed just before a timeout.
                if read(directory/name) == new:
                    applied.append(name)
                raise
            applied.append(name)
        for name, pair in changes.items():
            if read(directory/name) != pair["new"]:
                raise Failure("配置写入后校验失败。")
        if needs_reload and any(pair["old"] != pair["new"] for pair in changes.values()):
            if active() != current:
                raise Failure("校验期间活动配置已切换。")
            call(["profile", "check", current])
            call(["reload"])
            reloaded = True
            if active() != current:
                raise Failure("重载后活动配置发生变化。")
    except BaseException:
        incomplete = False
        for name in reversed(applied):
            try:
                update(scope, directory/name, changes[name]["new"], initial[name])
            except Exception:
                incomplete = True
        if needs_reload and applied:
            try:
                if active() != current:
                    incomplete = True
                else:
                    call(["reload"])
            except Exception:
                incomplete = True
        if incomplete:
            raise Failure("部署中断，自动回退不完整。请保留备份并检查当前配置。") from None
        raise
    return {"changed": applied, "reloaded": reloaded, "active": current}


def dispatch(req):
    scope, op = req["scope"], req["op"]
    if scope not in MAINS or op not in ("read", "validate", "install", "restore", "upload"):
        raise Failure("不支持的部署操作。")
    base = ("Library/Application Support/Surge/Profiles" if scope == "gateway" else
            "Library/Mobile Documents/iCloud~com~nssurge~inc/Documents")
    directory = Path.home()/base
    if not directory.is_dir():
        raise Failure("找不到 Surge 配置目录。")
    with lock(directory, op in ("install", "restore")):
        if op in ("read", "upload"):
            names = req["names"]
            if not isinstance(names, list):
                raise Failure("文件清单无效。")
            for name in names:
                check_name(name, scope, readonly=(op == "read"))
                if CACHE_FILE.fullmatch(name) and (directory/".managed").is_symlink():
                    raise Failure("托管缓存目录为符号链接，请检查路径。")
            if op == "upload":
                if scope != "clients":
                    raise Failure("仅客户端需要核对 iCloud 状态。")
                return {"uploaded": all(cloud_status(directory/name) for name in names)}
            return {"files": {n: read(directory/n) for n in names}, "active": active()}
        changes, checks = req["files"], list(req.get("checks", []))
        if not isinstance(changes, dict) or any(n not in MAINS[scope] for n in checks):
            raise Failure("主配置清单无效。")
        for name, pair in changes.items():
            check_name(name, scope)
            if set(pair) != {"old", "new"} or any(v is not None and not isinstance(v, str) for v in pair.values()):
                raise Failure("变更数据无效。")
            if name in MAINS[scope]:
                if pair["new"] is None:
                    raise Failure("主配置不能删除。")
                if name not in checks:
                    checks.append(name)
        if op == "validate":
            validate(directory, changes, checks)
            return {}
        return install(directory, scope, changes, checks)


if __name__ == "__main__":
    os.umask(0o077)
    try:
        print(json.dumps({"ok": True, **dispatch(json.load(sys.stdin))}, ensure_ascii=False))
    except Failure as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
    except Exception:
        print(json.dumps({"ok": False, "error": "读取配置、执行校验或文件操作失败。"}, ensure_ascii=False))
</code></pre>

</details>

<details>
<summary>准备iPhone订阅快照.py · 提取节点和地址映射，校验手机快照</summary>

<pre><code>#!/usr/bin/env python3
"""根据本地 Surge 订阅预演生成 iPhone 快照，不修改当前配置。"""

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


CLOUD = Path.home() / "Library/Mobile Documents"
DOCS = CLOUD / "iCloud~com~nssurge~inc/Documents"
MAIN = "HOME-PONTE.conf"
WORK = Path(__file__).resolve().parent.parent / "work"
SECTIONS = ("Proxy", "Host")
REGIONS = ("HK", "JP", "US", "SG")


class Invalid(Exception):
    pass


def parse_sections(text):
    sections = {}
    current = []
    for line in text.splitlines():
        match = re.fullmatch(r"\s*\[([^\]]+)\]\s*", line)
        if match:
            name = match.group(1).strip()
            if name in sections:
                raise Invalid("配置含重名配置段。请检查输入文件。")
            current = sections[name] = []
        else:
            current.append(line)
    return sections


def snapshot_entries(sections, section):
    entries = {}
    seen = set()
    for line in sections.get(section, []):
        clean = line.strip()
        if clean.startswith("#!"):
            raise Invalid(f"[{section}] 含外部引用或条件指令，请先提供展开后的 Surge 订阅。")
        if not clean or clean.startswith(("#", ";", "//")):
            continue
        key, sep, value = clean.partition("=")
        name = key.strip()
        if not sep or not name or not value.strip():
            raise Invalid(f"[{section}] 有不完整的条目。")
        if name.casefold() in seen:
            raise Invalid(f"[{section}] 含重名条目。")
        seen.add(name.casefold())
        entries[name] = clean
    if not entries:
        raise Invalid(f"订阅缺少有效 [{section}]。请提供同时含节点和入口映射的完整 Surge 配置。")
    return entries


def includes(body):
    result = []
    for line in body:
        if not line.strip().lower().startswith("#!include"):
            continue
        match = re.fullmatch(r"\s*#!include\s+([\w. -]+\.dconf)\s*", line, re.I)
        if not match:
            raise Invalid("当前入口已采用其他引用方式，请先核对 iPhone 的依赖关系。")
        result.append(match.group(1).strip())
    return result


def region_counts(group_text, proxies):
    groups = parse_sections(group_text).get("Proxy Group", [])
    counts = {}
    for code in REGIONS:
        matches = [line.partition("=")[2] for line in groups
                   if line.partition("=")[0].strip() == "TAG-" + code]
        if len(matches) != 1:
            raise Invalid(f"当前策略中找不到唯一的 TAG-{code}。请核对地区组名称。")
        pattern = re.search(r'(?:^|,)\s*policy-regex-filter\s*=\s*"([^"]+)"', matches[0])
        if not pattern or not re.search(r'(?:^|,)\s*include-all-proxies\s*=\s*true\b', matches[0], re.I):
            raise Invalid(f"TAG-{code} 地区过滤方式已变化。请先检查策略组。")
        try:
            regex = re.compile(pattern.group(1))
        except re.error:
            raise Invalid(f"TAG-{code} 当前的过滤表达式无法离线检查。") from None
        counts[code] = sum(bool(regex.search(name)) for name in proxies)
        if not counts[code]:
            raise Invalid(f"新订阅没有匹配 TAG-{code} 的节点。请检查服务地区或新命名规则。")
    return counts


def validate_context(snapshot, proxies):
    cli = shutil.which("surge-cli") or "/Applications/Surge.app/Contents/Applications/surge-cli"
    main_text = (DOCS / MAIN).read_text(encoding="utf-8-sig")
    main = parse_sections(main_text)
    sources = includes(main.get("Proxy", []))
    if len(sources) != 1 or sources != includes(main.get("Host", [])):
        raise Invalid("iPhone 的 Proxy 和 Host 未引用同一份本地快照，请先检查配置结构。")
    policies = includes(main.get("Proxy Group", []))
    if len(policies) != 1:
        raise Invalid("iPhone 的策略组来源已变化，请先核对主配置。")
    dependencies = {f for body in main.values() for f in includes(body)}
    WORK.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="surge-check-", dir=WORK) as folder:
        stage = Path(folder)
        (stage / MAIN).write_text(main_text, encoding="utf-8")
        for name in dependencies:
            text = snapshot if name == sources[0] else (DOCS / name).read_text(encoding="utf-8-sig")
            if includes(text.splitlines()):
                raise Invalid("检测到多层本地引用，请先核对 iPhone 的依赖关系。")
            (stage / name).write_text(text, encoding="utf-8")
        counts = region_counts((stage / policies[0]).read_text(encoding="utf-8"), proxies)
        result = subprocess.run([cli, "--check", str(stage / MAIN)],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30)
        if result.returncode:
            raise Invalid("Surge 离线校验未通过。请检查订阅格式和 iPhone 的本地依赖。")
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("provider", type=Path, help="供应商提供的本地 Surge .conf 文件")
    parser.add_argument("output", type=Path, help="独立任务目录中要新建的 .dconf 文件")
    args = parser.parse_args()
    os.umask(0o077)
    output = args.output.expanduser().absolute()
    parent = output.parent.resolve()
    if output.suffix.lower() != ".dconf":
        raise Invalid("输出文件应使用 .dconf 后缀。")
    live_roots = (CLOUD, Path.home() / "Library/Application Support/Surge")
    if any(parent == root or root in parent.parents for root in live_roots):
        raise Invalid("请将预演结果放在独立任务目录中。")
    if os.path.lexists(output):
        raise Invalid("输出文件已存在。请改用新的文件名。")
    provider = parse_sections(args.provider.expanduser().read_text(encoding="utf-8-sig"))
    entries = {s: snapshot_entries(provider, s) for s in SECTIONS}
    snapshot = "\n\n".join("[" + s + "]\n" + "\n".join(entries[s].values()) for s in SECTIONS) + "\n"
    counts = validate_context(snapshot, entries["Proxy"])
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=parent) as handle:
        handle.write(snapshot)
        handle.flush()
        os.fsync(handle.fileno())
        try:
            os.link(handle.name, output)
        except FileExistsError:
            raise Invalid("输出文件已存在。请改用新的文件名。") from None
    print("候选快照已生成，Surge 离线校验通过。")
    print("节点", len(entries["Proxy"]), "条，入口映射", len(entries["Host"]), "条。")
    print("地区匹配数", "，".join(f"{code} {counts[code]}" for code in REGIONS))


if __name__ == "__main__":
    try:
        main()
    except Invalid as exc:
        sys.exit(str(exc))
    except (OSError, UnicodeError, subprocess.TimeoutExpired):
        sys.exit("读取、保存或本地校验失败。请检查文件、目录权限和 surge-cli 的安装情况。")
</code></pre>

</details>

<details>
<summary>核对TAG订阅.py · 比对供应商文件和已加载的数据</summary>

<pre><code>#!/usr/bin/env python3
"""将本地候选订阅与两台 Mac 已加载的数据及 iCloud 中的 iPhone 快照比对。"""
import argparse
import csv
from pathlib import Path
import runpy
import shlex
import subprocess
import sys

snapshot = runpy.run_path(str(Path(__file__).with_name("准备iPhone订阅快照.py")))
parse = snapshot["parse_sections"]
entries = snapshot["snapshot_entries"]
invalid = snapshot["Invalid"]
docs = snapshot["DOCS"]
cli = "/Applications/Surge.app/Contents/Applications/surge-cli"


def surge(host, *args):
    cmd = [cli, *args]
    if host == "Mac mini":
        cmd = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=6", "macmini", shlex.join(cmd)]
    result = subprocess.run(cmd, capture_output=True, timeout=20)
    if result.returncode:
        raise invalid("无法读取 Surge，请检查 SSH、Surge 运行状态及当前配置。")
    return result.stdout.decode()


def values(sections, section):
    parsed = entries(sections, section)
    return {name: tuple(next(csv.reader([line.partition("=")[2].strip()], skipinitialspace=True)))
            for name, line in parsed.items()}


def compare(label, section, expected, actual, allowed_local=()):
    missing = expected.keys() - actual.keys()
    different = sum(actual[k] != expected[k] for k in actual.keys() &amp; expected.keys())
    extra = actual.keys() - expected.keys() - set(allowed_local)
    print(f"{label} [{section}]　缺少 {len(missing)}　内容不同 {different}　额外 {len(extra)}")
    return not (missing or different or extra)


def check_mac(label, profile, candidate):
    if surge(label, "profile", "current").strip() != "Current Profile: " + profile:
        raise invalid("当前配置名称与这套部署不一致。")
    if label == "MacBook":
        main = (docs / (profile + ".conf")).read_text(encoding="utf-8-sig")
    else:
        main = subprocess.run(
            ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=6", "macmini",
             'cat "&#36;HOME/Library/Application Support/Surge/Profiles/HomeSplit-TAG.conf"'],
            capture_output=True, timeout=20, check=True,
        ).stdout.decode()
    main_sections = parse(main)
    ok = True
    for section in ("Proxy", "Host"):
        raw = surge(label, "profile", "section", "get", section)
        live = values({section: raw.splitlines()}, section)
        local = {line.partition("=")[0].strip() for line in main_sections[section]
                 if "=" in line and not line.lstrip().startswith(("#", ";", "//"))}
        ok &amp;= compare(label, section, candidate[section], live, local)
    if label == "Mac mini":
        rules = surge(label, "profile", "section", "get", "Rule")
        groups = {line.partition("=")[0].strip() for line in
                  surge(label, "profile", "section", "get", "Proxy Group").splitlines() if "=" in line}
        for device in ("Air", "iPhone"):
            tag = "ChatGPT-Home-" + device
            targets = []
            for row in csv.reader(rules.splitlines(), skipinitialspace=True):
                if len(row) &gt;= 3 and row[:2] == ["USER-AGENT", tag]:
                    targets.append(row[2])
            if len(targets) != 1:
                print(tag, "转发规则数量有变化，请核对网关。")
                ok = False
            elif targets[0] in groups:
                print(tag, "当前使用策略组，请核对实测最终节点。")
            elif targets[0] in candidate["Proxy"]:
                print(tag, "固定节点名仍存在于候选订阅。")
            else:
                print(tag, "固定节点在候选订阅中缺失，切换前需处理。")
                ok = False
    return ok


def check_phone(candidate):
    sections = parse((docs / "HOME-PONTE.conf").read_text(encoding="utf-8-sig"))
    refs = [snapshot["includes"](sections[s]) for s in ("Proxy", "Host")]
    if len(refs[0]) != 1 or refs[0] != refs[1]:
        raise invalid("iPhone 的节点与入口映射来源已变化。")
    phone = parse((docs / refs[0][0]).read_text(encoding="utf-8-sig"))
    checks = [compare("iCloud 手机快照", s, candidate[s], values(phone, s)) for s in candidate]
    return all(checks)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("provider", type=Path, help="本地完整 Surge 订阅或候选 iPhone 快照")
    args = parser.parse_args()
    sections = parse(args.provider.expanduser().read_text(encoding="utf-8-sig"))
    candidate = {s: values(sections, s) for s in ("Proxy", "Host")}
    success = True
    for label, profile in (("Mac mini", "HomeSplit-TAG"), ("MacBook", "HOME-MAC"), ("iCloud", None)):
        try:
            success &amp;= check_mac(label, profile, candidate) if profile else check_phone(candidate)
        except (invalid, OSError, ValueError, KeyError, csv.Error, subprocess.SubprocessError):
            print(f"{label} 无法完成核对，请检查连接、当前配置和数据格式。")
            success = False
    return 0 if success else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (invalid, OSError, UnicodeError, ValueError, csv.Error):
        sys.exit("读取候选文件失败，请提供含完整 [Proxy] 和 [Host] 的本地 Surge 配置。")
</code></pre>

</details>

<details>
<summary>同步网关共享规则.command · 把两份共享直连规则同步到网关</summary>

<pre><code>#!/bin/zsh
# 在 MacBook 上运行。Mac mini 从自身已同步的 iCloud 配置目录读取这两份规则。
set -euo pipefail
docs_dir="&#36;HOME/Library/Mobile Documents/iCloud~com~nssurge~inc/Documents"
downloads_hash=&#36;(shasum -a 256 "&#36;docs_dir/Downloads-Direct.dconf" | cut -d' ' -f1)
media_hash=&#36;(shasum -a 256 "&#36;docs_dir/Media-Direct.dconf" | cut -d' ' -f1)
ssh -o BatchMode=yes macmini python3 - "&#36;downloads_hash" "&#36;media_hash" &lt;&lt;'PY'
from pathlib import Path
from tempfile import TemporaryDirectory, NamedTemporaryFile
import os
import subprocess
import hashlib
import sys

os.umask(0o077)
docs = Path.home() / "Library/Mobile Documents/iCloud~com~nssurge~inc/Documents"
profiles = Path.home() / "Library/Application Support/Surge/Profiles"
cli = "/Applications/Surge.app/Contents/Applications/surge-cli"
name = "HomeSplit-TAG"
shared = ("Downloads-Direct.dconf", "Media-Direct.dconf")
main = profiles / (name + ".conf")

def surge(*args):
    result = subprocess.run([cli, *args], capture_output=True, timeout=30)
    if result.returncode:
        raise RuntimeError("Surge 校验或重载失败，请检查配置：" + args[0])
    return result.stdout.decode()

def replace(path, data):
    with NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
    os.chmod(tmp.name, path.stat().st_mode &amp; 0o777)
    os.replace(tmp.name, path)

if surge("profile", "current").strip() != "Current Profile: " + name:
    raise SystemExit("Mac mini 当前使用了其他配置。")
entry = main.read_bytes()
if not all(("#!include " + file).encode() in entry for file in shared):
    raise SystemExit("网关主配置已调整，请先核对共享文件名。")
old = {file: (profiles / file).read_bytes() for file in shared}
new = {file: (docs / file).read_bytes() for file in shared}
if [hashlib.sha256(new[file]).hexdigest() for file in shared] != sys.argv[1:]:
    raise SystemExit("Mac mini 的 iCloud 副本仍在同步，请稍后重试。")
changed = [file for file in shared if old[file] != new[file]]
if not changed:
    surge("profile", "check", name)
    print("网关共享规则已一致，配置校验通过。")
    raise SystemExit(0)
with TemporaryDirectory(dir=profiles) as tmp:
    folder = Path(tmp)
    for file in profiles.iterdir():
        if (file.is_file() and file.suffix == ".dconf") or file.name == ".managed":
            (folder / file.name).symlink_to(file)
    (folder / main.name).write_bytes(entry)
    for file in shared:
        (folder / file).unlink()
        (folder / file).write_bytes(new[file])
    surge("--check", str(folder / main.name))
applied = []
try:
    for file in changed:
        target = profiles / file
        if main.read_bytes() != entry or target.read_bytes() != old[file] or (docs / file).read_bytes() != new[file]:
            raise RuntimeError("配置在同步期间发生变化。")
        replace(target, new[file])
        applied.append(file)
    surge("profile", "check", name)
    surge("reload")
except BaseException:
    for file in reversed(applied):
        target = profiles / file
        if target.read_bytes() == new[file]:
            replace(target, old[file])
    if applied:
        surge("reload")
    raise
print("网关已加载 " + "、".join(changed))
PY
</code></pre>

</details>
