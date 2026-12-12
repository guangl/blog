---
title: Neovim 常用快捷键
date: 2026-11-17 19:55:38
updated: 2026-12-12 12:31:58
categories:
  - 开发工具
tags:
  - Neovim
  - SQL
description: 我的 Neovim 快捷键速查，从跨文件查日志、提取达梦参数到选中整条 SQL，也收录了代码跳转、Git 分块暂存和项目会话的常用按键。
article:
  ai_label: generated
---

只记得某条 SQL 里有 `ORDER BY create_time`，却想不起文件名时，我会按 `空格 sg`，输入这段文字，选中结果后按 `Enter` 跳到对应行。想在这个文件里接着找，就按 `空格 sl` 模糊筛选各行。遇到大文件，这个键会调出原生的 `/` 搜索，回车后用 `n` 和 `N` 前后跳。

**看过旧版文章的话，留意一下 `空格 fw`。现在它会保存当前文件，搜正文已经改用 `空格 sg`。** 记得文件名时，仍然用 `空格 ff`。

<!-- more -->

我这台 Mac 现在用 Neovim 0.13.0，下面的空格菜单是我自己的配置。先按 `Esc` 回普通模式，再依次按空格、`s`、`g`。只按到 `空格 s` 停一下，which-key 就会列出搜索菜单。连分类也想不起来时，按 **`空格 ?`**，输入“格式化”或“终端”查按键。

## 找到文件并打开

| 想做什么 | 怎么按 |
| --- | --- |
| 按文件名查找、切换已打开的文件、找最近文件 | `空格 ff`、`空格 fb`、`空格 fr` |
| 在 Yazi 里定位当前文件、浏览工作目录 | `空格 fy`、`空格 fd` |
| 新建文件、保存、显示完整路径 | `空格 fn`、`空格 fw`、`空格 fp` |
| 搜正文、搜光标下的词、恢复上次搜索 | `空格 sg`、`空格 sw`、`空格 sr` |
| 搜索项目里的 TODO 和 FIXME | `空格 st`，在文件里用 `空格 sn` 和 `空格 sp` 跳到下一处、上一处 |
| 查询当前 JSON 或 YAML | `空格 sq`，输入 jq 或 yq 表达式，例如 `.items[0].name` |

搜索结果里有好几处要看时，我会在 Snacks 搜索窗口按 `Ctrl+q`，把选中的条目送到 Quickfix。没选条目就会送入全部结果。用 `空格 sk` 打开或收起列表，按 `]q` 看下一处，`[q` 回上一处。在只读列表里按 `>`，每条结果前后各多显示两行，按 `<` 收起。展开会加载匹配的文件，查大日志时我会先缩小范围。

要把一段文字替换到多个文件里，我会用 `空格 sb` 打开 Grug Far。填好 Search 和 Replace，再检查 Paths 和每一处匹配。确认范围后，在这个窗口的普通模式按 `\r` 执行替换。

## 从日志里取出参数，拼成 SQL

### 按线程号查日志

比如要查线程 8624 在报错前做了什么，我会先打开当天的一份日志，按 `空格 flg`，选对应编码下的“线程号”，输入 `8624`。这样可以同时查到 `tid=8624` 和 `[8624]` 这两种写法。按 `Ctrl+q` 等搜索完成，再到结果列表里展开上下文。

从日志里发起搜索，会递归查它所在的目录。从其他文件发起，则从工作目录开始。菜单里有 UTF-8 和 GB18030 两组，GBK 日志选后者。选“关键词”会按原文查找，选“错误”或“警告”会直接搜索，最多显示 10,000 条结果。

### 从达梦 PARAMS 日志里复制参数

日志里有时间、线程号和参数，我只想把参数粘到另一个窗口。用 `V` 选中包含下面这条完整记录的行，按 `空格 dl`，剪贴板里就有两行值，原日志保持不变。

```text
PARAMS(SEQNO, TYPE, DATA) = {(1, INT, 42), (2, VARCHAR, 'alice')}
```

```text
42
alice
```

**两种模式都保留原文，区别在于处理范围和结果显示方式。**

- 日志里夹着其他内容时，先选中完整记录再按 `空格 dl`。记录前可以带时间戳，提取后只复制结果。
- 整个文件都是以 `PARAMS` 开头的参数记录时，直接在普通模式按 `空格 dl`。结果会复制到剪贴板，同时显示在下方的临时分屏里。关掉分屏就会清除这个临时缓冲区。

### 把一列值变成 IN 条件

比如我从查询结果里复制了两行姓氏，粘到 SQL 编辑区。

```text
O'Brien
陈
```

光标放在第一行，按 `Vj` 选中两行，再按 `空格 dei`，选区会变成这一行。

```sql
IN ('O''Brien', '陈')
```

名字里的单引号会自动写成两个。只想逐行加引号就用 `空格 deq`，只在行间加逗号用 `空格 dec`。这三个操作都会去掉每行首尾的空白、跳过空行。生成的 IN 列表把每个值都当作字符串。

### 用模板写查询

在文件类型为 `sql` 的编辑区里，我会进入插入模式，输入 `sel`，用 `Ctrl+n` 或 `Ctrl+p` 选中模板，按 `Tab` 展开。填好列名后按 `Alt+j` 跳到表名，再按一次填写条件。`Alt+k` 回到上一个占位符。

| 达梦模板 | 查询内容 |
| --- | --- |
| `dmsess`、`dmsql` | 会话列表、其他活动会话正在执行的 SQL |
| `dmlock` | 锁等待和阻塞会话 |
| `dmspace` | 表空间总页数、已用页数和使用率 |
| `dmpara` | 参数当前值和文件值，默认查 `PORT` |

### 格式化和执行要分开

我用 `空格 dn` 新建 SQL 标签页，按 `空格 dc` 选择连接，按 `空格 dq` 打开 Grip 查询窗口。要保留新建的查询，先用 `:saveas 查询.sql` 存到磁盘。

一个文件写了好几条查询时，把光标放进目标语句，直接按 `vak` 选中整条顶层 SQL，连分号一起选。只要正文就按 `vik`。用 `]k` 跳到下一条，`[k` 回到上一条。这些键和模板都不会执行查询。

- **整理 SQL** 用 `空格 df`。普通模式处理全文，用 `v` 或 `V` 选中后只处理选区。
- **添加注释** 时，选中文字按 `g/` 包成 `/* ... */`，按 `g+` 包成 `/*+ ... */`。
- **执行 SQL** 前核对当前连接，再选中要执行的语句按 `空格 dr`。这条快捷键只在可视模式下生效。我这里的达梦连接一次只接受一条以 `SELECT` 开头的查询，最多返回 200 行。

## 日志乱码时怎么读

打开文件时，Neovim 会先看 BOM，再尝试 UTF-8、GB18030，最后回退到 Latin-1。中文显示不对时，我先用 `:set fenc?` 看这次用了什么编码。常用 GBK 中文按 GB18030 读出来也能正常显示。

| 想做什么 | 怎么按 |
| --- | --- |
| 用 UTF-8、GBK、GB18030 重新读取 | `空格 feu`、`空格 feb`、`空格 feg` |
| 选择写入编码 | `空格 fec`，确认内容后再用 `:w` 保存 |
| 切换日志高亮、切换只读模式 | `空格 flh`、`空格 flr` |
| 在 Unix 时间戳和本地时间之间转换 | `空格 et`，支持秒、13 位毫秒和带毫秒的日期时间 |

只想读日志时，重新读取就够了，不用转码保存。有未保存的修改时，重读会被拦住。大日志打开后自动进入只读模式，每行只高亮前 512 字节，文件仍会完整读入内存。

## 改一个词，或同时改多处

把光标停在 `alice` 上，按 `saiw'` 就得到 `'alice'`。要把外面的单引号改成双引号，按 `sr'"`。再按 `sd"`，就只剩下原来的词。忘记这些组合时，也可以从 `空格 eb` 进入包围符号菜单。

| 想做什么 | 怎么按 |
| --- | --- |
| 添加、删除、替换包围符号 | `空格 eba`、`空格 ebd`、`空格 ebr`，再按动作或符号 |
| 跳到屏幕上的文字 | `空格 ms`，输入目标文字，按提示选位置 |
| 给下一处匹配、全部匹配添加光标 | `空格 mn`、`空格 ma` |
| 向下、向上增加光标 | `空格 mj`、`空格 mk` |
| 按行排序、去重并保留第一次出现的顺序 | `空格 es`、`空格 ed`，未选中时处理全文 |
| 对齐多行配置 | 用 `V` 选几行，按 `空格 ea` 或 `gA`，再按 `=` 预览，回车确认，`Esc` 取消 |
| 找回较早的修改、查看寄存器 | `空格 eu`、`空格 er` |

### 按函数和参数编辑

比如要把 `lookup(name, id)` 改成 `lookup(id, name)`，把光标放在 `name` 上，直接按 `>A` 就能交换两个参数。只想改参数内容，按 `cia` 后输入新值。下面这些键都不用先按空格。

| 对象 | 选中整体 / 内部 | 跳到上一个 / 下一个开头 | 与上一个 / 下一个交换 |
| --- | --- | --- | --- |
| 函数 | `vaf` / `vif` | `[f` / `]f` | `<F` / `>F` |
| 参数 | `vaa` / `via` | `[a` / `]a` | `<A` / `>A` |
| 代码块或 SQL 语句 | `vak` / `vik` | `[k` / `]k` | `<K` / `>K` |

这些操作依赖 Tree-sitter，只在当前语法支持时启用，大文件和日志会跳过。把跳转键里的字母换成大写就能跳到末尾，例如 `]F` 跳到下一个函数结尾。要切换 Vim 参数列表中的文件，可以用 `:previous` 和 `:next`。

### 写代码和看诊断

读长函数时，按 `空格 ct` 可以开关窗口顶部的代码上下文。文件大纲、定义和引用需要语言服务器支持。`空格 cp` 汇总项目里已有的诊断，不会触发全项目扫描。

| 想做什么 | 怎么按 |
| --- | --- |
| 看文件大纲、跳到定义、查找引用 | `空格 co`、`空格 cg`、`空格 cu` |
| 查看项目诊断 | `空格 cp` |
| 格式化文件、重命名符号、查看代码操作 | `空格 cf`、`空格 cr`、`空格 ca` |
| 查看本行诊断、列出当前文件的问题 | `空格 cd`、`空格 cl` |
| 按当前缩进插入、进入插入模式并显示候选 | `空格 ci`、`空格 cb` |
| 切换当前折叠、预览折叠内容 | `空格 za`、`空格 zp` |
| 全部折叠、全部展开 | `空格 zc`、`空格 zo` |

已经在插入模式时，按 `Ctrl+Space` 显示候选，`Ctrl+n`、`Ctrl+p` 上下选择，`Tab` 接受，`Ctrl+e` 取消。插入模式按空格只会输入空格。

## 对照两个文件

我习惯先用 `空格 wv` 左右分屏，再用 `空格 fb` 选另一个已打开的文件。按 `空格 wm` 后可以连续操作，小写 `hjkl` 切换窗口，大写 `H`、`L` 调宽度，`J`、`K` 调高度，`=` 均分，`Esc` 退出。

| 想做什么 | 怎么按 |
| --- | --- |
| 上下分屏、关闭当前窗口 | `空格 wh`、`空格 wx` |
| 新建空白标签页、把当前文件放到新标签页 | `空格 tn`、`空格 to` |
| 切到上一个、下一个标签页 | `空格 th`、`空格 tl` |
| 直达第 1 到第 9 个标签页、关闭当前标签页 | `空格 t1` 到 `空格 t9`、`空格 tx` |

## 运行项目和查看 Git 改动

按 `空格 pp` 运行当前项目，按 `空格 pt` 在独立终端跑测试。测试启动前只会保存当前有文件名且改过的文件。改了好几个文件时，记得先保存其他文件。测试还在跑时再按一次 `空格 pt`，就能回到测试终端。

想自己敲命令，就按 `空格 ps` 打开项目浮动终端。要把它暂时藏起来，先按 `Ctrl+\`，再按 `Ctrl+n` 回到终端普通模式，最后按 `空格 ph`。

看哪些文件改过，用 `空格 gs`。要逐块查看差异或暂存改动，用 `空格 gg` 打开 LazyGit，按 `q` 返回。两个入口都先找当前文件所在的 Git 仓库，再找工作目录所在的仓库。

如果同一个文件里有两处改动，只想暂存其中一处，我会按 `空格 gn` 跳到下一个改动块，按 `空格 gh` 预览，确认后按 `空格 ga` 暂存。光标所在位置只有已暂存的改动时，`空格 ga` 会取消暂存。`空格 gp` 回到上一处改动。

想知道某一行为什么这样写，按 `空格 gb` 看当前行的提交历史。要看整个文件的历史，按 `空格 gf`。回车会关闭预览，不会切换提交。

## 回到上次的分屏和光标位置

正常退出时，配置会为打开了文件的项目自动保存布局。下次启动后，在主页直接按 `s`，或在普通模式按 `空格 pl`，就能恢复上次会话。

| 想做什么 | 怎么按 |
| --- | --- |
| 手动保存、恢复当前项目的布局 | `空格 pw`、`空格 pr` |
| 按保存时间挑选项目会话 | `空格 pf` |

每个项目只保留最近一次布局，包括文件路径、标签页、分屏和光标位置。**会话不保存未写入磁盘的正文。** 未命名的 SQL、Grip、终端、Quickfix 和大文件都会跳过。当前有未保存的修改时，恢复会中止并提示。

## 调整编辑器，或查一个键怎么用

| 想做什么 | 怎么按 |
| --- | --- |
| 搜索快捷键、查看消息历史 | `空格 ?`、`空格 hn` |
| 搜配置文件、直接编辑 init.lua | `空格 hc`、`空格 he` |
| 管理插件、管理语言工具、安装缺少的环境依赖 | `空格 hp`、`空格 hm`、`空格 hi` |
| 退出 Neovim | `空格 hq`，有未保存的修改时会提示 |

同一个键在不同文件里行为不一样时，我会用 `:verbose nmap <Space>df` 看普通模式的定义，再用 `:verbose xmap <Space>df` 对照可视模式。要看当前缓冲区单独设置了哪些键，用 `:nmap <buffer>`。

## 原生键位与文件类型索引

以下保留我在 Neovim 0.12.7 上整理的原生键位，方便查旧版。这里的逗号代表当时配置的 `<LocalLeader>`。要确认当前文件用了哪条映射，可以执行 `:verbose nmap <buffer> [[`，查看定义来自哪个文件。

<details>
<summary>日常编辑、原生列表跳转和终端按键</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 移动、编辑 | 普通模式 `w` / `b` 前后跳词，`0` / `$` 到行首 / 行尾，`gg` / `G` 到文件首尾。`i` / `a` 在光标前 / 后插入，`dd` 剪切整行，`yy` 复制整行，`Y` 复制到行尾，`p` / `P` 在光标后 / 前粘贴，`.` 重复上次修改。 |
| 组合操作 | `ciw` 改当前词，`di"` 删引号里的内容，`yap` 复制整段，`Ctrl+v` 按列选择。`[空格` / `]空格` 在上方 / 下方加空行。 |
| 搜索和重复 | `/` / `?` 向后文 / 前文搜索，选中文字后按 `*` / `#` 向后文 / 前文找选区。`&` 沿用标志重复上次替换。按整行选择后用 `@{寄存器}` / `Q` 在各行执行指定 / 最近录制的宏。 |
| 匹配与打开 | `%` / `g%` 沿两个方向跳到配对项，`[%` / `]%` 跳到外层配对边界，可视模式用 `a%` 选配对结构。`gx` 用系统应用打开路径或网址。 |
| 列表间跳转 | `[q` / `]q` 前后跳 quickfix 条目，`[Q` / `]Q` 跳首尾，`[ Ctrl+q` / `] Ctrl+q` 按文件跳。换成 `l`、`L`、`Ctrl+l` 可跳位置列表。`[a` / `]a`、`[A` / `]A` 前后或首尾跳参数列表；有 Tree-sitter 参数映射的文件优先跳代码参数。`[B` / `]B` 跳缓冲区首尾，`[ Ctrl+t` / `] Ctrl+t` 前后跳预览标签匹配。 |
| 终端和命令行 | 常规终端输入模式用 `Ctrl+\` 再 `Ctrl+n` 回普通模式，改按 `Ctrl+o` 则临时执行一个普通模式命令。支持 shell 提示符标记的终端里，`[[` / `]]` 跳前后提示符。命令行里 `Ctrl+f` 打开历史窗口。 |


</details>

<details>
<summary>SQL、Markdown 和 Python 的局部键例子</summary>


SQL 文件另有一套原生局部键。在普通或可视模式，`[[` / `]]` 找前后 `BEGIN`，`[]` / `][` 找前后 `END`，`[{` / `]}` 找数据库对象定义，`["` / `]"` 找注释块。原生 SQL 全能补全中，`Ctrl+c` 后按 `t` / `v` / `p` / `c` 找表 / 视图 / 过程 / 列，`l` / `L` 处理逗号分隔的列名，`R` 重置缓存。后缀 `k`、`f`、`o`、`T`、`s`、`a` 分别选关键字、函数、选项、类型、语句、语法项；左右方向键可在表和列之间进出。

在 Markdown 里，`[[` / `]]` 跳上一节 / 下一节。Python 里的 `[m` / `]m` 跳函数开头，`[M` / `]M` 跳函数结尾。文件类型改变时，这些局部映射也会改变。


</details>

### 按模式查原生命令

下面按 0.12.7 帮助索引列出按键。展开一个分组，在本机帮助中可按组查到每个键的说明。内置行为和前面表格相遇时，以当前模式、当前缓冲区的映射为准。例如，这套配置中 SQL 编辑区的 `Ctrl+l` 切换到右侧窗口，而原生命令的说明是重绘屏幕。每组括号里的帮助命令可以在本机离线查看。

<details>
<summary>插入模式（:help insert-index）</summary>

想从寄存器插入刚复制的文字，在插入模式按 Ctrl+r，再按双引号。

<p><code>CTRL-@</code>、<code>CTRL-A</code>、<code>CTRL-C</code>、<code>CTRL-D</code>、<code>CTRL-E</code>、<code>CTRL-G CTRL-J</code>、<code>CTRL-G j</code>、<code>CTRL-G &lt;Down&gt;</code>、<code>CTRL-G CTRL-K</code>、<code>CTRL-G k</code>、<code>CTRL-G &lt;Up&gt;</code>、<code>CTRL-G u</code></p>
<p><code>CTRL-G U</code>、<code>&lt;BS&gt;</code>、<code>{char1}&lt;BS&gt;{char2}</code>、<code>CTRL-H</code>、<code>&lt;Tab&gt;</code>、<code>CTRL-I</code>、<code>&lt;NL&gt;</code>、<code>CTRL-J</code>、<code>CTRL-K {char1} {char2}</code>、<code>&lt;CR&gt;</code>、<code>CTRL-M</code>、<code>CTRL-N</code></p>
<p><code>CTRL-O</code>、<code>CTRL-P</code>、<code>CTRL-Q</code>、<code>CTRL-SHIFT-Q {char}</code>、<code>CTRL-R {register}</code>、<code>CTRL-R CTRL-R {register}</code>、<code>CTRL-R CTRL-O {register}</code>、<code>CTRL-R CTRL-P {register}</code>、<code>CTRL-T</code>、<code>CTRL-U</code>、<code>CTRL-V {char}</code>、<code>CTRL-SHIFT-V {char}</code></p>
<p><code>CTRL-V {number}</code>、<code>CTRL-W</code>、<code>CTRL-X {mode}</code>、<code>CTRL-Y</code>、<code>&lt;Esc&gt;</code>、<code>CTRL-[</code>、<code>CTRL-\ CTRL-N</code>、<code>CTRL-\ CTRL-G</code>、<code>CTRL-]</code>、<code>CTRL-^</code>、<code>CTRL-_</code>、<code>0 CTRL-D</code></p>
<p><code>^ CTRL-D</code>、<code>&lt;Del&gt;</code>、<code>&lt;Left&gt;</code>、<code>&lt;S-Left&gt;</code>、<code>&lt;C-Left&gt;</code>、<code>&lt;Right&gt;</code>、<code>&lt;S-Right&gt;</code>、<code>&lt;C-Right&gt;</code>、<code>&lt;Up&gt;</code>、<code>&lt;S-Up&gt;</code>、<code>&lt;Down&gt;</code>、<code>&lt;S-Down&gt;</code></p>
<p><code>&lt;Home&gt;</code>、<code>&lt;C-Home&gt;</code>、<code>&lt;End&gt;</code>、<code>&lt;C-End&gt;</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;PageDown&gt;</code>、<code>&lt;F1&gt;</code>、<code>&lt;Help&gt;</code>、<code>&lt;Insert&gt;</code>、<code>&lt;LeftMouse&gt;</code>、<code>&lt;ScrollWheelDown&gt;</code>、<code>&lt;S-ScrollWheelDown&gt;</code></p>
<p><code>&lt;ScrollWheelUp&gt;</code>、<code>&lt;S-ScrollWheelUp&gt;</code>、<code>&lt;ScrollWheelLeft&gt;</code>、<code>&lt;S-ScrollWheelLeft&gt;</code>、<code>&lt;ScrollWheelRight&gt;</code>、<code>&lt;S-ScrollWheelRight&gt;</code></p>

</details>

<details>
<summary>插入模式的 Ctrl+x 补全（:help i_CTRL-X_index）</summary>

输入文件路径的一部分后，按 Ctrl+x 再按 Ctrl+f，查看匹配的文件名。

<p><code>CTRL-X CTRL-D</code>、<code>CTRL-X CTRL-E</code>、<code>CTRL-X CTRL-F</code>、<code>CTRL-X CTRL-I</code>、<code>CTRL-X CTRL-K</code>、<code>CTRL-X CTRL-L</code>、<code>CTRL-X CTRL-N</code>、<code>CTRL-X CTRL-O</code>、<code>CTRL-X CTRL-P</code>、<code>CTRL-X CTRL-R</code>、<code>CTRL-X CTRL-S</code>、<code>CTRL-X CTRL-T</code></p>
<p><code>CTRL-X CTRL-Y</code>、<code>CTRL-X CTRL-U</code>、<code>CTRL-X CTRL-V</code>、<code>CTRL-X CTRL-Z</code>、<code>CTRL-X CTRL-]</code>、<code>CTRL-X s</code></p>

</details>

<details>
<summary>插入模式的原生补全菜单（:help popupmenu-keys）</summary>

原生补全菜单里，Ctrl+y 接受选中项，Ctrl+e 取消。本机编辑区的 Blink 补全键见正文。

<p><code>CTRL-E</code>、<code>CTRL-Y</code>、<code>CTRL-L</code>、<code>&lt;CR&gt;</code>、<code>&lt;BS&gt;</code>、<code>CTRL-H</code>、<code>&lt;Up&gt;</code>、<code>&lt;Down&gt;</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;PageDown&gt;</code></p>

</details>

<details>
<summary>普通模式（:help normal-index）</summary>

想把当前行拷贝到下一行，按 yy 再按 p。

<p><code>CTRL-A</code>、<code>CTRL-B</code>、<code>CTRL-C</code>、<code>CTRL-D</code>、<code>CTRL-E</code>、<code>CTRL-F</code>、<code>CTRL-G</code>、<code>&lt;BS&gt;</code>、<code>CTRL-H</code>、<code>&lt;Tab&gt;</code>、<code>CTRL-I</code>、<code>&lt;NL&gt;</code></p>
<p><code>&lt;S-NL&gt;</code>、<code>CTRL-J</code>、<code>CTRL-L</code>、<code>&lt;CR&gt;</code>、<code>&lt;S-CR&gt;</code>、<code>CTRL-M</code>、<code>CTRL-N</code>、<code>CTRL-O</code>、<code>CTRL-P</code>、<code>CTRL-R</code>、<code>CTRL-T</code>、<code>CTRL-U</code></p>
<p><code>CTRL-V</code>、<code>CTRL-W {char}</code>、<code>CTRL-X</code>、<code>CTRL-Y</code>、<code>CTRL-Z</code>、<code>CTRL-\ CTRL-N</code>、<code>CTRL-\ CTRL-G</code>、<code>CTRL-]</code>、<code>CTRL-^</code>、<code>CTRL-&lt;Tab&gt;</code>、<code>&lt;Space&gt;</code>、<code>!{motion}{filter}</code></p>
<p><code>!!{filter}</code>、<code>"{register}</code>、<code>#</code>、<code>$</code>、<code>%</code>、<code>{count}%</code>、<code>&amp;</code>、<code>'{a-zA-Z0-9}</code>、<code>''</code>、<code>'(</code>、<code>')</code>、<code>'&lt;</code></p>
<p><code>'&gt;</code>、<code>'[</code>、<code>']</code>、<code>'{</code>、<code>'}</code>、<code>(</code>、<code>)</code>、<code>*</code>、<code>+</code>、<code>&lt;S-+&gt;</code>、<code>,</code>、<code>-</code></p>
<p><code>&lt;S--&gt;</code>、<code>.</code>、<code>/{pattern}&lt;CR&gt;</code>、<code>/&lt;CR&gt;</code>、<code>0</code>、<code>1</code>、<code>2</code>、<code>3</code>、<code>4</code>、<code>5</code>、<code>6</code>、<code>7</code></p>
<p><code>8</code>、<code>9</code>、<code>:</code>、<code>{count}:</code>、<code>;</code>、<code>&lt;{motion}</code>、<code>&lt;&lt;</code>、<code>={motion}</code>、<code>==</code>、<code>&gt;{motion}</code>、<code>&gt;&gt;</code>、<code>?{pattern}&lt;CR&gt;</code></p>
<p><code>?&lt;CR&gt;</code>、<code>@{a-z}</code>、<code>@:</code>、<code>@@</code>、<code>A</code>、<code>B</code>、<code>["x]C</code>、<code>["x]D</code>、<code>E</code>、<code>F{char}</code>、<code>G</code>、<code>H</code></p>
<p><code>I</code>、<code>J</code>、<code>K</code>、<code>L</code>、<code>M</code>、<code>N</code>、<code>O</code>、<code>["x]P</code>、<code>R</code>、<code>["x]S</code>、<code>T{char}</code>、<code>U</code></p>
<p><code>V</code>、<code>W</code>、<code>["x]X</code>、<code>["x]Y</code>、<code>ZZ</code>、<code>ZQ</code>、<code>[{char}</code>、<code>]{char}</code>、<code>^</code>、<code>_</code>、<code>`{a-zA-Z0-9}</code>、<code>`(</code></p>
<p><code>`)</code>、<code>`&lt;</code>、<code>`&gt;</code>、<code>`[</code>、<code>`]</code>、<code>"``"</code>、<code>`{</code>、<code>`}</code>、<code>a</code>、<code>b</code>、<code>["x]c{motion}</code>、<code>["x]cc</code></p>
<p><code>["x]d{motion}</code>、<code>["x]dd</code>、<code>do</code>、<code>dp</code>、<code>e</code>、<code>f{char}</code>、<code>g{char}</code>、<code>h</code>、<code>i</code>、<code>j</code>、<code>k</code>、<code>l</code></p>
<p><code>m{A-Za-z}</code>、<code>n</code>、<code>o</code>、<code>["x]p</code>、<code>q{0-9a-zA-Z"}</code>、<code>q</code>、<code>Q</code>、<code>q:</code>、<code>q/</code>、<code>q?</code>、<code>r{char}</code>、<code>["x]s</code></p>
<p><code>t{char}</code>、<code>u</code>、<code>v</code>、<code>w</code>、<code>["x]x</code>、<code>["x]y{motion}</code>、<code>["x]yy</code>、<code>z{char}</code>、<code>{</code>、<code>|</code>、<code>}</code>、<code>~</code></p>
<p><code>~{motion}</code>、<code>&lt;C-End&gt;</code>、<code>&lt;C-Home&gt;</code>、<code>&lt;C-Left&gt;</code>、<code>&lt;C-LeftMouse&gt;</code>、<code>&lt;C-Right&gt;</code>、<code>&lt;C-RightMouse&gt;</code>、<code>&lt;C-Tab&gt;</code>、<code>["x]&lt;Del&gt;</code>、<code>{count}&lt;Del&gt;</code>、<code>&lt;Down&gt;</code>、<code>&lt;End&gt;</code></p>
<p><code>&lt;F1&gt;</code>、<code>&lt;Help&gt;</code>、<code>&lt;Home&gt;</code>、<code>&lt;Insert&gt;</code>、<code>&lt;Left&gt;</code>、<code>&lt;LeftMouse&gt;</code>、<code>&lt;MiddleMouse&gt;</code>、<code>&lt;PageDown&gt;</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;Right&gt;</code>、<code>&lt;RightMouse&gt;</code>、<code>&lt;S-Down&gt;</code></p>
<p><code>&lt;S-Left&gt;</code>、<code>&lt;S-LeftMouse&gt;</code>、<code>&lt;S-Right&gt;</code>、<code>&lt;S-RightMouse&gt;</code>、<code>&lt;S-Up&gt;</code>、<code>&lt;Undo&gt;</code>、<code>&lt;Up&gt;</code>、<code>&lt;ScrollWheelDown&gt;</code>、<code>&lt;S-ScrollWheelDown&gt;</code>、<code>&lt;ScrollWheelUp&gt;</code>、<code>&lt;S-ScrollWheelUp&gt;</code>、<code>&lt;ScrollWheelLeft&gt;</code></p>
<p><code>&lt;S-ScrollWheelLeft&gt;</code>、<code>&lt;ScrollWheelRight&gt;</code>、<code>&lt;S-ScrollWheelRight&gt;</code></p>

</details>

<details>
<summary>文本对象（:help objects）</summary>

光标在一对双引号之间时，先按 v，再按 i 和双引号，就能只选中引号里的内容。

<p><code>a"</code>、<code>a'</code>、<code>a(</code>、<code>a)</code>、<code>a&lt;</code>、<code>a&gt;</code>、<code>aB</code>、<code>aW</code>、<code>a[</code>、<code>a]</code>、<code>a`</code>、<code>ab</code></p>
<p><code>ap</code>、<code>as</code>、<code>at</code>、<code>aw</code>、<code>a{</code>、<code>a}</code>、<code>i"</code>、<code>i'</code>、<code>i(</code>、<code>i)</code>、<code>i&lt;</code>、<code>i&gt;</code></p>
<p><code>iB</code>、<code>iW</code>、<code>i[</code>、<code>i]</code>、<code>i`</code>、<code>ib</code>、<code>ip</code>、<code>is</code>、<code>it</code>、<code>iw</code>、<code>i{</code>、<code>i}</code></p>

</details>

<details>
<summary>窗口命令（:help CTRL-W）</summary>

已有两个分屏时，先按 Ctrl+w，再按 =，可以让窗口均分空间。

<p><code>CTRL-W CTRL-B</code>、<code>CTRL-W CTRL-C</code>、<code>CTRL-W CTRL-D</code>、<code>CTRL-W CTRL-F</code>、<code>CTRL-W CTRL-G</code>、<code>CTRL-W CTRL-H</code>、<code>CTRL-W CTRL-I</code>、<code>CTRL-W CTRL-J</code>、<code>CTRL-W CTRL-K</code>、<code>CTRL-W CTRL-L</code>、<code>CTRL-W CTRL-N</code>、<code>CTRL-W CTRL-O</code></p>
<p><code>CTRL-W CTRL-P</code>、<code>CTRL-W CTRL-Q</code>、<code>CTRL-W CTRL-R</code>、<code>CTRL-W CTRL-S</code>、<code>CTRL-W CTRL-T</code>、<code>CTRL-W CTRL-V</code>、<code>CTRL-W CTRL-W</code>、<code>CTRL-W CTRL-X</code>、<code>CTRL-W CTRL-Z</code>、<code>CTRL-W CTRL-]</code>、<code>CTRL-W CTRL-^</code>、<code>CTRL-W CTRL-_</code></p>
<p><code>CTRL-W +</code>、<code>CTRL-W -</code>、<code>CTRL-W &lt;</code>、<code>CTRL-W =</code>、<code>CTRL-W &gt;</code>、<code>CTRL-W H</code>、<code>CTRL-W J</code>、<code>CTRL-W K</code>、<code>CTRL-W L</code>、<code>CTRL-W P</code>、<code>CTRL-W R</code>、<code>CTRL-W S</code></p>
<p><code>CTRL-W T</code>、<code>CTRL-W W</code>、<code>CTRL-W ]</code>、<code>CTRL-W ^</code>、<code>CTRL-W _</code>、<code>CTRL-W b</code>、<code>CTRL-W c</code>、<code>CTRL-W d</code>、<code>CTRL-W f</code>、<code>CTRL-W F</code>、<code>CTRL-W g CTRL-]</code>、<code>CTRL-W g ]</code></p>
<p><code>CTRL-W g }</code>、<code>CTRL-W g f</code>、<code>CTRL-W g F</code>、<code>CTRL-W g t</code>、<code>CTRL-W g T</code>、<code>CTRL-W g &lt;Tab&gt;</code>、<code>CTRL-W h</code>、<code>CTRL-W i</code>、<code>CTRL-W j</code>、<code>CTRL-W k</code>、<code>CTRL-W l</code>、<code>CTRL-W n</code></p>
<p><code>CTRL-W o</code>、<code>CTRL-W p</code>、<code>CTRL-W q</code>、<code>CTRL-W r</code>、<code>CTRL-W s</code>、<code>CTRL-W t</code>、<code>CTRL-W v</code>、<code>CTRL-W w</code>、<code>CTRL-W x</code>、<code>CTRL-W z</code>、<code>CTRL-W |</code>、<code>CTRL-W }</code></p>
<p><code>CTRL-W &lt;Down&gt;</code>、<code>CTRL-W &lt;Up&gt;</code>、<code>CTRL-W &lt;Left&gt;</code>、<code>CTRL-W &lt;Right&gt;</code></p>

</details>

<details>
<summary>方括号命令（:help [）</summary>

在 quickfix 列表中，]q 到下一条，[q 回上一条。

<p><code>[ CTRL-D</code>、<code>[ CTRL-I</code>、<code>[#</code>、<code>['</code>、<code>[(</code>、<code>[*</code>、<code>[`</code>、<code>[/</code>、<code>[D</code>、<code>[I</code>、<code>[P</code>、<code>[[</code></p>
<p><code>[]</code>、<code>[c</code>、<code>[d</code>、<code>[f</code>、<code>[i</code>、<code>[m</code>、<code>[p</code>、<code>[s</code>、<code>[z</code>、<code>[{</code>、<code>[&lt;MiddleMouse&gt;</code>、<code>] CTRL-D</code></p>
<p><code>] CTRL-I</code>、<code>]#</code>、<code>]'</code>、<code>])</code>、<code>]*</code>、<code>]`</code>、<code>]/</code>、<code>]D</code>、<code>]I</code>、<code>]P</code>、<code>][</code>、<code>]]</code></p>
<p><code>]c</code>、<code>]d</code>、<code>]f</code>、<code>]i</code>、<code>]m</code>、<code>]p</code>、<code>]s</code>、<code>]z</code>、<code>]}</code>、<code>]&lt;MiddleMouse&gt;</code></p>

</details>

<details>
<summary>g 开头的命令（:help g）</summary>

想回到当前文件的第一行，普通模式连按两次 g。

<p><code>g CTRL-G</code>、<code>g CTRL-H</code>、<code>g CTRL-]</code>、<code>g#</code>、<code>g$</code>、<code>g&amp;</code>、<code>g'{mark}</code>、<code>g`{mark}</code>、<code>g*</code>、<code>g+</code>、<code>g,</code>、<code>g-</code></p>
<p><code>g0</code>、<code>g8</code>、<code>g;</code>、<code>g&lt;</code>、<code>g?</code>、<code>g??</code>、<code>g?g?</code>、<code>gD</code>、<code>gE</code>、<code>gH</code>、<code>gI</code>、<code>gJ</code></p>
<p><code>gN</code>、<code>["x]gP</code>、<code>gQ</code>、<code>gR</code>、<code>gT</code>、<code>gU{motion}</code>、<code>gV</code>、<code>g]</code>、<code>g^</code>、<code>g_</code>、<code>ga</code>、<code>gd</code></p>
<p><code>ge</code>、<code>gf</code>、<code>gF</code>、<code>gg</code>、<code>gh</code>、<code>gi</code>、<code>gj</code>、<code>gk</code>、<code>gm</code>、<code>gM</code>、<code>gn</code>、<code>go</code></p>
<p><code>["x]gp</code>、<code>gq{motion}</code>、<code>gr{char}</code>、<code>gs</code>、<code>gt</code>、<code>gu{motion}</code>、<code>gv</code>、<code>gw{motion}</code>、<code>gx</code>、<code>g@{motion}</code>、<code>g~{motion}</code>、<code>g&lt;Down&gt;</code></p>
<p><code>g&lt;End&gt;</code>、<code>g&lt;Home&gt;</code>、<code>g&lt;LeftMouse&gt;</code>、<code>g&lt;MiddleMouse&gt;</code>、<code>g&lt;RightMouse&gt;</code>、<code>g&lt;Tab&gt;</code>、<code>g&lt;Up&gt;</code></p>

</details>

<details>
<summary>z 开头的命令（:help z）</summary>

想展开光标下的折叠，按 zo。想把这一处折回去，按 zc。

<p><code>z&lt;CR&gt;</code>、<code>z{height}&lt;CR&gt;</code>、<code>z+</code>、<code>z-</code>、<code>z.</code>、<code>z=</code>、<code>zA</code>、<code>zC</code>、<code>zD</code>、<code>zE</code>、<code>zF</code>、<code>zG</code></p>
<p><code>zH</code>、<code>zL</code>、<code>zM</code>、<code>zN</code>、<code>zO</code>、<code>zR</code>、<code>zW</code>、<code>zX</code>、<code>z^</code>、<code>za</code>、<code>zb</code>、<code>zc</code></p>
<p><code>zd</code>、<code>ze</code>、<code>zf{motion}</code>、<code>zg</code>、<code>zh</code>、<code>zi</code>、<code>zj</code>、<code>zk</code>、<code>zl</code>、<code>zm</code>、<code>zn</code>、<code>zo</code></p>
<p><code>zp</code>、<code>zP</code>、<code>zr</code>、<code>zs</code>、<code>zt</code>、<code>zuw</code>、<code>zug</code>、<code>zuW</code>、<code>zuG</code>、<code>zv</code>、<code>zw</code>、<code>zx</code></p>
<p><code>zy</code>、<code>zz</code>、<code>z&lt;Left&gt;</code>、<code>z&lt;Right&gt;</code></p>

</details>

<details>
<summary>操作符等待模式（:help operator-pending-index）</summary>

按下 d 后，V 可以指定按整行删除。例如 dVj 会删除当前行及下一行。

<p><code>v</code>、<code>V</code>、<code>CTRL-V</code></p>

</details>

<details>
<summary>可视模式（:help visual-index）</summary>

用 V 选几行后按 >，可以把所有选中行向右缩进一级。

<p><code>CTRL-\ CTRL-N</code>、<code>CTRL-\ CTRL-G</code>、<code>CTRL-A</code>、<code>CTRL-C</code>、<code>CTRL-G</code>、<code>&lt;BS&gt;</code>、<code>CTRL-H</code>、<code>CTRL-O</code>、<code>CTRL-V</code>、<code>CTRL-X</code>、<code>&lt;Esc&gt;</code>、<code>CTRL-]</code></p>
<p><code>!{filter}</code>、<code>:</code>、<code>&lt;</code>、<code>=</code>、<code>&gt;</code>、<code>A</code>、<code>C</code>、<code>D</code>、<code>I</code>、<code>J</code>、<code>K</code>、<code>O</code></p>
<p><code>P</code>、<code>R</code>、<code>S</code>、<code>U</code>、<code>V</code>、<code>X</code>、<code>Y</code>、<code>a"</code>、<code>a'</code>、<code>a(</code>、<code>a)</code>、<code>a&lt;</code></p>
<p><code>a&gt;</code>、<code>aB</code>、<code>aW</code>、<code>a[</code>、<code>a]</code>、<code>a`</code>、<code>ab</code>、<code>ap</code>、<code>as</code>、<code>at</code>、<code>aw</code>、<code>a{</code></p>
<p><code>a}</code>、<code>c</code>、<code>d</code>、<code>g CTRL-A</code>、<code>g CTRL-X</code>、<code>gJ</code>、<code>gq</code>、<code>gv</code>、<code>i"</code>、<code>i'</code>、<code>i(</code>、<code>i)</code></p>
<p><code>i&lt;</code>、<code>i&gt;</code>、<code>iB</code>、<code>iW</code>、<code>i[</code>、<code>i]</code>、<code>i`</code>、<code>ib</code>、<code>ip</code>、<code>is</code>、<code>it</code>、<code>iw</code></p>
<p><code>i{</code>、<code>i}</code>、<code>o</code>、<code>p</code>、<code>r</code>、<code>s</code>、<code>u</code>、<code>v</code>、<code>x</code>、<code>y</code>、<code>~</code></p>

</details>

<details>
<summary>命令行编辑（:help ex-edit-index）</summary>

输入很长的冒号命令时，Ctrl+b 回到行首，Ctrl+e 到行尾。

<p><code>CTRL-A</code>、<code>CTRL-B</code>、<code>CTRL-C</code>、<code>CTRL-D</code>、<code>CTRL-E</code>、<code>CTRL-F</code>、<code>CTRL-G</code>、<code>&lt;BS&gt;</code>、<code>{char1} &lt;BS&gt; {char2}</code>、<code>CTRL-H</code>、<code>&lt;Tab&gt;</code>、<code>&lt;S-Tab&gt;</code></p>
<p><code>'wildchar'</code>、<code>CTRL-I</code>、<code>&lt;NL&gt;</code>、<code>CTRL-J</code>、<code>CTRL-K {char1} {char2}</code>、<code>CTRL-L</code>、<code>&lt;CR&gt;</code>、<code>CTRL-M</code>、<code>CTRL-N</code>、<code>CTRL-P</code>、<code>CTRL-Q</code>、<code>CTRL-R {regname}</code></p>
<p><code>CTRL-R CTRL-R {regname}</code>、<code>CTRL-R CTRL-O {regname}</code>、<code>CTRL-T</code>、<code>CTRL-U</code>、<code>CTRL-V</code>、<code>CTRL-W</code>、<code>CTRL-Y</code>、<code>&lt;Esc&gt;</code>、<code>CTRL-[</code>、<code>CTRL-\ CTRL-N</code>、<code>CTRL-\ CTRL-G</code>、<code>CTRL-\ e {expr}</code></p>
<p><code>CTRL-]</code>、<code>CTRL-^</code>、<code>&lt;Del&gt;</code>、<code>&lt;Left&gt;</code>、<code>&lt;S-Left&gt;</code>、<code>&lt;C-Left&gt;</code>、<code>&lt;Right&gt;</code>、<code>&lt;S-Right&gt;</code>、<code>&lt;C-Right&gt;</code>、<code>&lt;Up&gt;</code>、<code>&lt;S-Up&gt;</code>、<code>&lt;Down&gt;</code></p>
<p><code>&lt;S-Down&gt;</code>、<code>&lt;Home&gt;</code>、<code>&lt;End&gt;</code>、<code>&lt;PageDown&gt;</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;Insert&gt;</code>、<code>&lt;LeftMouse&gt;</code></p>

</details>

<details>
<summary>命令行补全菜单（:help wildmenu）</summary>

原生命令行补全菜单中，Ctrl+e 取消这次补全并还原输入。

<p><code>&lt;Up&gt;</code>、<code>&lt;Down&gt;</code>、<code>&lt;Left&gt;</code>、<code>&lt;Right&gt;</code>、<code>&lt;CR&gt;</code>、<code>CTRL-E</code>、<code>CTRL-Y</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;PageDown&gt;</code></p>

</details>

<details>
<summary>终端输入模式（:help terminal-mode-index）</summary>

想在终端输出里用普通模式搜索，先按 Ctrl+反斜杠，再按 Ctrl+n，然后输入 / 和搜索词。

<p><code>CTRL-\ CTRL-N</code>、<code>CTRL-\ CTRL-O</code></p>

</details>

网页上也可以直接按模式查原生命令。[Neovim 官方按键索引](https://neovim.io/doc/user/vimindex/)

### 随文件类型加载的原生映射

下面是同一版本自带的文件类型插件在空缓冲区注册的局部键。表中沿用 Neovim 记号，`<C-W>` 表示 `Ctrl+w`，开头的逗号是旧配置的 `<LocalLeader>`。同一键在不同文件类型中可能调用不同动作，打开实际文件后用 `:verbose nmap <buffer> [[` 这样的命令看定义。

<details>
<summary>展开 50 种文件类型的局部键</summary>

<table>
<thead><tr><th>文件类型</th><th>模式与局部键</th></tr></thead>
<tbody>
<tr><td><code>abaqus</code></td><td>普通　<code>,,</code>、<code>,s</code>、<code>[[</code>、<code>]]</code><br>可视、选择、操作符　<code>,,</code>、<code>,s</code></td></tr>
<tr><td><code>ada</code></td><td>普通、插入　<code>&lt;F7&gt;</code>、<code>&lt;Space&gt;aj</code>、<code>&lt;Space&gt;al</code></td></tr>
<tr><td><code>bzl</code>、<code>pyrex</code>、<code>python</code></td><td>普通、可视、操作符　<code>[M</code>、<code>[[</code>、<code>[]</code>、<code>[m</code>、<code>]M</code>、<code>][</code>、<code>]]</code>、<code>]m</code></td></tr>
<tr><td><code>changelog</code></td><td>普通、可视　<code>&lt;Space&gt;o</code></td></tr>
<tr><td><code>checkhealth</code></td><td>普通　<code>[[</code>、<code>]]</code>、<code>gO</code></td></tr>
<tr><td><code>cobol</code></td><td>普通　<code>&lt;</code>、<code>&lt;&lt;</code>、<code>&gt;</code>、<code>&gt;&gt;</code>、<code>[[</code>、<code>[]</code>、<code>][</code>、<code>]]</code><br>可视、选择　<code>&lt;</code>、<code>&gt;</code>、<code>[[</code>、<code>[]</code>、<code>][</code>、<code>]]</code><br>操作符　<code>[[</code>、<code>[]</code>、<code>][</code>、<code>]]</code><br>插入　<code>&lt;C-D&gt;</code>、<code>&lt;C-T&gt;</code>、<code>&lt;Tab&gt;</code></td></tr>
<tr><td><code>context</code></td><td>普通　<code>[[</code>、<code>[]</code>、<code>[{</code>、<code>][</code>、<code>]]</code>、<code>]}</code><br>可视、选择　<code>[[</code>、<code>[]</code>、<code>[{</code>、<code>][</code>、<code>]]</code>、<code>]}</code>、<code>a$</code>、<code>i$</code>、<code>tp</code><br>操作符　<code>a$</code>、<code>i$</code>、<code>tp</code></td></tr>
<tr><td><code>cucumber</code></td><td>普通　<code>&lt;C-W&gt;&lt;C-D&gt;</code>、<code>&lt;C-W&gt;d</code>、<code>[&lt;C-D&gt;</code>、<code>[d</code>、<code>]&lt;C-D&gt;</code>、<code>]d</code></td></tr>
<tr><td><code>dictconf</code>、<code>dictdconf</code>、<code>ps1</code></td><td>插入　<code>#</code></td></tr>
<tr><td><code>eiffel</code></td><td>普通、可视　<code>[-</code>、<code>[[</code>、<code>[m</code>、<code>]-</code>、<code>]]</code>、<code>]m</code></td></tr>
<tr><td><code>eruby</code>、<code>haml</code>、<code>ruby</code></td><td>普通　<code>&lt;C-W&gt;&lt;C-F&gt;</code>、<code>&lt;C-W&gt;&lt;C-]&gt;</code>、<code>&lt;C-W&gt;]</code>、<code>&lt;C-W&gt;f</code>、<code>&lt;C-W&gt;g&lt;C-]&gt;</code>、<code>&lt;C-W&gt;g]</code>、<code>&lt;C-W&gt;gf</code>、<code>&lt;C-W&gt;g}</code>、<code>&lt;C-W&gt;}</code>、<code>&lt;C-]&gt;</code>、<code>[M</code>、<code>[[</code>、<code>[]</code>、<code>[m</code>、<code>]M</code>、<code>][</code>、<code>]]</code>、<code>]m</code>、<code>g&lt;C-]&gt;</code>、<code>g]</code>、<code>gf</code><br>可视　<code>[M</code>、<code>[[</code>、<code>[]</code>、<code>[m</code>、<code>]M</code>、<code>][</code>、<code>]]</code>、<code>]m</code>、<code>aM</code>、<code>am</code>、<code>iM</code>、<code>im</code><br>操作符　<code>aM</code>、<code>am</code>、<code>iM</code>、<code>im</code><br>命令行　<code>&lt;C-R&gt;&lt;C-F&gt;</code></td></tr>
<tr><td><code>gdscript</code>、<code>livebook</code>、<code>mermaid</code>、<code>nvim-pack</code></td><td>普通、可视　<code>[[</code>、<code>]]</code></td></tr>
<tr><td><code>gitrebase</code></td><td>普通　<code>&lt;C-A&gt;</code>、<code>&lt;C-X&gt;</code></td></tr>
<tr><td><code>gitsendemail</code>、<code>mail</code></td><td>普通、可视、选择　<code>,q</code></td></tr>
<tr><td><code>go</code>、<code>obse</code>、<code>vhdl</code></td><td>普通、可视、选择、操作符　<code>[[</code>、<code>[]</code>、<code>][</code>、<code>]]</code></td></tr>
<tr><td><code>gprof</code></td><td>普通、可视、选择、操作符　<code>&lt;C-]&gt;</code></td></tr>
<tr><td><code>hamster</code></td><td>普通、可视、选择、操作符　<code>[#</code>、<code>[[</code>、<code>[]</code>、<code>]#</code>、<code>][</code>、<code>]]</code></td></tr>
<tr><td><code>help</code></td><td>普通　<code>[[</code>、<code>]]</code>、<code>g==</code>、<code>gO</code></td></tr>
<tr><td><code>hog</code>、<code>zimbu</code></td><td>普通　<code>[[</code>、<code>]]</code></td></tr>
<tr><td><code>j</code>、<code>pod</code></td><td>普通、可视、操作符　<code>[[</code>、<code>[]</code>、<code>][</code>、<code>]]</code></td></tr>
<tr><td><code>lprolog</code></td><td>普通、可视、选择　<code>,C</code>、<code>,c</code></td></tr>
<tr><td><code>man</code></td><td>普通　<code>&lt;2-LeftMouse&gt;</code>、<code>gO</code>、<code>j</code>、<code>k</code>、<code>q</code></td></tr>
<tr><td><code>markdown</code></td><td>普通　<code>[[</code>、<code>]]</code>、<code>gO</code><br>可视　<code>[[</code>、<code>]]</code></td></tr>
<tr><td><code>mf</code>、<code>mp</code></td><td>普通、可视、选择　<code>[[</code>、<code>[]</code>、<code>[{</code>、<code>][</code>、<code>]]</code>、<code>]}</code></td></tr>
<tr><td><code>mysql</code>、<code>sql</code></td><td>普通、可视　<code>["</code>、<code>[[</code>、<code>[]</code>、<code>[{</code>、<code>]"</code>、<code>][</code>、<code>]]</code>、<code>]}</code><br>插入　<code>&lt;C-C&gt;L</code>、<code>&lt;C-C&gt;R</code>、<code>&lt;C-C&gt;T</code>、<code>&lt;C-C&gt;a</code>、<code>&lt;C-C&gt;c</code>、<code>&lt;C-C&gt;f</code>、<code>&lt;C-C&gt;k</code>、<code>&lt;C-C&gt;l</code>、<code>&lt;C-C&gt;o</code>、<code>&lt;C-C&gt;p</code>、<code>&lt;C-C&gt;s</code>、<code>&lt;C-C&gt;t</code>、<code>&lt;C-C&gt;v</code>、<code>&lt;Left&gt;</code>、<code>&lt;Right&gt;</code></td></tr>
<tr><td><code>ocaml</code></td><td>普通　<code>,C</code>、<code>,S</code>、<code>,c</code>、<code>,s</code>、<code>,t</code><br>可视　<code>,C</code>、<code>,c</code>、<code>,t</code></td></tr>
<tr><td><code>pdf</code></td><td>普通　<code>&lt;C-T&gt;</code>、<code>&lt;C-]&gt;</code></td></tr>
<tr><td><code>php</code>、<code>rust</code></td><td>普通、可视、操作符　<code>[[</code>、<code>]]</code></td></tr>
<tr><td><code>racket</code></td><td>普通、可视　<code>K</code></td></tr>
<tr><td><code>spec</code></td><td>普通、可视、选择、操作符　<code>,c</code></td></tr>
<tr><td><code>tutor</code></td><td>普通　<code>&lt;2-LeftMouse&gt;</code>、<code>&lt;CR&gt;</code>、<code>&gt;&gt;</code></td></tr>
<tr><td><code>vb</code></td><td>普通、可视、选择　<code>[[</code>、<code>[]</code>、<code>][</code>、<code>]]</code></td></tr>
<tr><td><code>vim</code></td><td>普通、可视　<code>["</code>、<code>[[</code>、<code>[]</code>、<code>]"</code>、<code>][</code>、<code>]]</code></td></tr>
</tbody>
</table>

</details>
