---
title: Neovim 常用快捷键
date: 2026-11-17 19:55:38
updated: 2026-12-02 22:04:04
categories:
  - 开发工具
tags:
  - Neovim
  - AstroNvim
  - Codex
description: 从打开文件、选中 SQL 看执行计划，到把一个函数发给 Codex，按实际操作查这台 Mac 上的 Neovim 快捷键。
article:
  ai_label: generated
---

想在项目里找一段 SQL，我会先按 `空格 fw`，输入 `SELECT`，再按 `Enter` 跳到匹配行。文件打开后，只想在这一份文件里继续找，就按 `/`，输入要找的词，按 `Enter`，再用 `n` 看下一处。

这篇用的是我这台 Mac 上的 AstroNvim（Neovim 0.12.7）。**`空格 fw` 要按三下**，先按空格并松开，再依次按 `f`、`w`。**`Ctrl+r` 要同时按**，按住 Ctrl 再按 r。文中的大写字母需要按住 Shift，例如 `空格 aF` 的最后一下是 `Shift+f`。下文从编辑区的普通模式开始。如果正在输入文字，先按 `Esc`。

<!-- more -->

直接跳到[批量改词](#改一个词，或同时改多处) · [问 Codex](#把一个函数发给-Codex) · [查 SQL 计划](#选中一条-SQL-看执行计划) · [暂存 Git 改动](#只暂存准备提交的几行) · [查原生键位](#原生键位与文件类型索引)

## 找到文件并打开

- **记得文件名的一部分。** 按 `空格 ff`，输入 `config`，用上下方向键选文件，按 `Enter` 打开。
- **只记得文件里有一句代码。** 按 `空格 fw`，输入 `SELECT`，选中带文件名和行号的结果，按 `Enter` 跳过去。
- **文件已经打开。** 按 `空格 fb`，从已打开的文件里选。Neovim 把这些编辑中的内容称为缓冲区。
- **想先看看目录。** 按 `空格 e` 打开左侧文件树，用 `j`、`k` 上下移动，按 `Enter` 展开目录或打开文件。

改完按 `空格 w` 保存，按 `空格 c` 关闭当前缓冲区。想回刚才那个文件，按 `空格 bp`。如果要把两个文件左右对照，在 `空格 ff` 的结果上按 `Ctrl+v`，新文件会在垂直分屏里打开。

<details>
<summary>更多查找方式（隐藏文件、最近文件、命令和历史）</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 找文件，包括隐藏和忽略项 | `空格 fF` |
| 只列 Git 文件 | `空格 fg` |
| 搜索文本，包括隐藏和忽略项 | `空格 fW` |
| 在项目里找光标下的词 | `空格 fc` |
| 在当前缓冲区的行里筛选 | `空格 fl` |
| 找最近打开的文件 | `空格 fo` |
| 只看当前目录的最近文件 | `空格 fO` |
| 一起搜索缓冲区、最近文件和项目文件 | `空格 fs` |
| 找 AstroNvim 配置文件 | `空格 fa` |
| 选择项目 | `空格 fp` |
| 找 Neovim 帮助 | `空格 fh` |
| 找 man 手册 | `空格 fm` |
| 找命令 | `空格 fC` |
| 找按键映射 | `空格 fk` |
| 找标记 | `空格 f'` |
| 查看寄存器 | `空格 fr` |
| 找撤销历史 | `空格 fu` |
| 查看通知 | `空格 fn` |
| 选择配色方案 | `空格 ft` |
| 找 TODO 注释 | `空格 fT` |
| 恢复上次搜索 | `空格 f Enter` |


</details>

<details>
<summary>切换缓冲区、排列标签、分屏和退出</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 切到顶栏的上一个缓冲区 | `[b` |
| 切到顶栏的下一个缓冲区 | `]b` |
| 按提示的字母切换到某个缓冲区 | `空格 bb` |
| 按提示的字母关闭某个缓冲区 | `空格 bd` |
| 选择缓冲区并上下分屏 | `空格 b\` |
| 选择缓冲区并左右分屏 | <code>空格 b&#124;</code> |
| 把当前缓冲区标签左移 | `<b` |
| 把当前缓冲区标签右移 | `>b` |
| 关闭当前缓冲区左边的缓冲区 | `空格 bl` |
| 关闭右边的缓冲区 | `空格 br` |
| 只保留当前缓冲区 | `空格 bc` |
| 关闭全部缓冲区 | `空格 bC` |
| 按扩展名排列 | `空格 bse` |
| 按可区分文件的相对路径排列 | `空格 bsr` |
| 按完整路径排列 | `空格 bsp` |
| 按缓冲区编号排列 | `空格 bsi` |
| 按最近使用时间排列 | `空格 bsm` |
| 新建空缓冲区 | `空格 n` |
| 重命名当前文件 | `空格 R` |
| 强制关闭当前缓冲区 | `空格 C` |
| 关闭当前窗口，有修改时询问 | `空格 q` |
| 退出所有窗口，有修改时询问 | `空格 Q` |
| 强制关闭当前窗口 | `Ctrl+q` |
| 强制写入已修改文件（普通、可视模式） | `Ctrl+s` |
| 上下分屏 | `\` |
| 左右分屏 | <code>&#124;</code> |
| 焦点移到左边的窗口 | `Ctrl+h` |
| 焦点移到下边的窗口 | `Ctrl+j` |
| 焦点移到上边的窗口 | `Ctrl+k` |
| 焦点移到右边的窗口 | `Ctrl+l` |
| 窗口高度减少两格 | `Ctrl+↑` |
| 窗口高度增加两格 | `Ctrl+↓` |
| 窗口宽度减少两格 | `Ctrl+←` |
| 窗口宽度增加两格 | `Ctrl+→` |
| 切到上一个标签页 | `[t` |
| 切到下一个标签页 | `]t` |
| 打开 quickfix 结果列表 | `空格 xq` |
| 打开当前窗口的位置列表 | `空格 xl` |


</details>

## 改一个词，或同时改多处

只改光标下的 `old_name`，按 `ciw`，输入 `new_name`，再按 `Esc`。这里 `c` 是修改，`iw` 指光标所在的整个词。想撤销这次修改，按 `u`；想重做，同时按 `Ctrl+r`。

如果要把当前文件中每个独立的 `old_name` 都改成 `new_name`，可以用多光标一起改。

1. 输入 `/\<old_name\>`，按 `Enter`。两侧的词边界可以避开 `old_name_backup`。
2. 按 `空格 ms`。主光标移到第一处，其他匹配处也出现光标。
3. 按 `ciw`，输入一次 `new_name`。每个光标所在的词都会跟着改。
4. 按一次 `Esc` 结束输入，再按一次清掉虚拟光标。

| 在编辑区想做什么 | 按键 |
| --- | --- |
| 切换当前行的注释 | `gcc` |
| 切换连续三行的注释 | `Vjj` 选三行，再按 `gc` |
| 选中整个函数 | `vaf` |
| 只改函数体 | `cif` |
| 格式化当前文件 | `空格 lf` |
| 格式化整份 SQL | `空格 sf` |
| 开关 Markdown 右侧预览 | `空格 mp` |

选函数需要该语言的 Tree-sitter 函数查询。`空格 lf` 需要当前语言服务支持格式化。

<details>
<summary>光标移动、选区、注释和代码结构</summary>


`v` 从光标处按字符选择，`V` 从当前行按行选择。搜索后按 `n` 沿搜索方向继续，按 `N` 反向查找。

| 模式 | 快捷键 | 用途 |
| --- | --- | --- |
| 普通、可视 | `j` / `k` | 按屏幕上的折行下移 / 上移，前面带数字时按文件行数移动。 |
| 普通 | `Ctrl+d` / `Ctrl+u`，`n` / `N` | 下翻 / 上翻半屏，沿搜索方向 / 反向找匹配；移动后光标所在行居中。 |
| 普通 | `gco` / `gcO` | 在下方 / 上方新开一行注释并开始输入。 |
| 普通、可视 | `空格 /` | 注释或取消注释当前行 / 选中的行。普通模式也可以用 `gc` 接动作，例如 `gcip` 切换整段注释。 |
| 可视 | `Tab` / `Shift+Tab` | 增加 / 减少缩进，保留选区。 |
| 插入 | `jk` 或 `jj` | 在 300 毫秒内连按，回到普通模式。 |

例如，`vaf` 是「选中整个函数」，`cif` 是「修改函数内部」。下面的对象都能接在 `v`、`d`、`c`、`y` 后面，需要该语言的 Tree-sitter 查询支持。

| 要操作的结构 | 连同边界 | 只取内部 |
| --- | --- | --- |
| 函数 | `af` | `if` |
| 类 | `ac` | `ic` |
| 代码块 | `ak` | `ik` |
| 参数 | `aa` | `ia` |
| 循环 | `ao` | `io` |
| 条件结构 | `a?` | `i?` |
| 作用域 | `ai` | `ii` |

| 光标要去哪 | 上一处 | 下一处 |
| --- | --- | --- |
| 函数开头 | `[f` | `]f` |
| 函数结尾 | `[F` | `]F` |
| 代码块开头 | `[k` | `]k` |
| 代码块结尾 | `[K` | `]K` |
| 参数开头 | `[a` | `]a` |
| 参数结尾 | `[A` | `]A` |
| Aerial 符号 | `[y` | `]y` |
| Aerial 树里上层的符号 | `[Y` | `]Y` |
| TODO 注释 | `[T` | `]T` |
| 当前符号的引用 | `[r` | `]r` |

想把当前参数与右边的参数互换，在普通模式按 `>A`，与左边互换按 `<A`。交换函数用 `>F`（向后）或 `<F`（向前）。交换代码块用 `>K`（向后）或 `<K`（向前）。`[i` 和 `]i` 跳到作用域的顶部和底部。

在可视模式，`an` 扩到父语法节点，`in` 缩到子节点。`[n` / `]n` 切换前后节点，`[N` / `]N` 只在同一级切换。


</details>

<details>
<summary>输入时使用补全和代码片段</summary>


| 想做什么 | 在输入文字时怎么按 |
| --- | --- |
| 显示候选，再查看候选说明 | 按 `Ctrl+空格`，再按可切换说明。 |
| 选下一项 | `Ctrl+n`、`Ctrl+j` 或 `↓`。菜单关闭时 `Ctrl+n` 也能呼出候选。 |
| 选上一项 | `Ctrl+p`、`Ctrl+k` 或 `↑`。菜单关闭时 `Ctrl+p` 也能呼出候选。 |
| 接受已选候选 | 按 `Enter`。`Ctrl+y` 可以选择并接受。 |
| 关闭候选列表 | 按 `Ctrl+e`。 |
| 跳到代码片段的下一个占位符 | 按 `Tab`，反向按 `Shift+Tab`。有候选时这两个键优先在列表中移动，选择模式也可用。 |
| 上下滚动说明文档 | 向上按 `Ctrl+u` 或 `Ctrl+b`，向下按 `Ctrl+d` 或 `Ctrl+f`。 |
| 用配对符号包裹已有文本 | 按 `Alt+e` 再选位置。空括号或引号之间按 `Backspace` 可以一起删除两侧符号。 |
| 停止输入，回到普通模式 | 按 `Esc`，或在 300 毫秒内连按 `jk` 或 `jj`。 |

在 `:` 命令行里，`Tab` 选择下一个原生候选，`Shift+Tab` 反向选择。命令行补全由 Neovim 和 Noice 显示。


</details>

<details>
<summary>多光标模式下还能用哪些编辑键</summary>


| 模式 | 多个光标一起响应的键 |
| --- | --- |
| 移动 | 各模式可用方向键、`Home`、`End`、`Ctrl+←/→`。普通和可视模式支持 `h/j/k/l`、`0`、`^`、`$`、`_`、`+`、`-`、空格、退格、回车、竖线，以及 `w/W`、`e/E`、`b/B`、`ge/gE`、`f/F`、`t/T`、`%`。普通模式还支持 `gg` / `G`。 |
| 普通 | `i/I`、`a/A`、`o/O`、`R` 进入编辑，`v` 开始选择。`x/X`、`Delete`、`d/dd/D` 删除，`c/cc/C/s` 修改，`r` 替换字符，`y/yy` 复制，`p/P` 粘贴。`>>` / `<<` 缩进，`J/gJ` 合并行，`.` 重复。`u` 撤销时也会退出多光标。 |
| 可视 | `o` 换到选区另一端，`iw/aw`、`iW/aW` 选词，`i` 或 `a` 后接引号、反引号、`b`、`B`、`>`、`t` 可选配对内容。`c` 修改，`y` 复制，`d` 或 `Delete` 删除，`<` / `>` 缩进，`J/gJ` 合并，`~`、`u/U`、`g~/gu/gU` 改大小写。 |
| 插入、替换 | `Backspace`、`Delete`、`Enter`、`Tab` 编辑，`Ctrl+w` 删除前一个词，`Ctrl+t/d` 调缩进，`Ctrl+n/p` 或 `Ctrl+x` 系列调用补全。插入模式下 `Insert` 转替换模式。 |


</details>

## 把一个函数发给 Codex

1. **放好光标。** 在编辑区把光标放进想问的函数，普通模式按 `空格 aF`，最后的 `F` 要大写。
2. **看右侧输入框。** Sidekick 会打开或聚焦 Codex，把函数源码放进去。遇到嵌套函数，取光标所在的最内层函数。
3. **补上问题。** 例如输入「这段代码在输入为空时会返回什么？」，按 `Enter` 才提交。
4. **回来继续改。** 在 Codex 面板按 `Ctrl+z`，光标回编辑区，回答继续留在右侧。想把面板也收起来，按 `Ctrl+.`。

| 在编辑区想做什么 | 按键 |
| --- | --- |
| 发送当前文件的引用 | `空格 af` |
| 发送自己选的几行 | `V` 选好行，再按 `空格 av` |
| 打开或收起面板 | `空格 aa` |

<details>
<summary>在 Codex 面板里选文件、切窗口或调整宽度</summary>


如果终端没识别 `Ctrl+.`，在 Codex 输入状态下先按 `Ctrl+q` 进入终端缓冲区的普通模式，再按 `q` 收起面板。临时想把面板调到 45 列，可以在按完 `Ctrl+q` 后执行 `:vertical resize 45`。

在 Sidekick 面板里，`Ctrl+b` 选缓冲区，`Ctrl+f` 选文件，终端输入状态下按 `Ctrl+p` 可插入提示词或上下文。普通模式下，`q` 或 `Ctrl+q` 收起面板，`Enter` 向终端发送回车。分屏方向上有相邻窗口时，可用 `Ctrl+h/j/k/l` 切过去。

右侧面板默认占总宽度的 40%。[本机使用的 Sidekick 配置](https://github.com/guangl/dotfiles/blob/b19a74561b5bfb76524853292f5bedcf6fd769e3/home/dot_config/nvim/lua/plugins/sidekick.lua)


</details>

## 选中一条 SQL 看执行计划

假设文件里有两条查询，我只想看第二条在 DuckDB 里怎么执行。

```sql
SELECT 1;
SELECT count(*) FROM range(10);
```

1. 普通模式输入 `:SqlDatabase`，按 `Enter`，选临时 DuckDB。这里也可以选择 DuckDB 文件或输入 PostgreSQL 连接。
2. 光标移到第二行，按大写 `V`。屏幕上应该只有第二行高亮；多行 SQL 可以按 `j` 继续向下选。
3. 按 `空格 se`，查看这条查询的估算计划。要看查询结果，重新选中同一行，按 `空格 sq`，这个例子会返回 `10`。

| 选中 SQL 后按 | 数据库会做什么 |
| --- | --- |
| `空格 sq` | 执行选中的语句，返回结果 |
| `空格 se` | 给出估算计划 |
| `空格 sa` | **实际执行**，返回运行计划 |
| `空格 sj` | 以 JSON 返回估算计划 |

`空格 se` 调用 `EXPLAIN`，`空格 sa` 调用 `EXPLAIN ANALYZE`。**这四组键在普通模式下会处理整个文件。** 切换连接用 `:SqlDatabase`。如果只是想让格式化工具按 PostgreSQL 语法排版，按 `空格 sd` 选择 `postgresql`，再按 `空格 sf` 格式化整份 SQL。[查看本机 Which-key 的 SQL 菜单](which-key-sql.webp)

<details>
<summary>打开数据库管理器、保存查询、从结果里复制一个值</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 打开或关闭数据库管理器（编辑区） | `空格 su` |
| 添加并保存数据库连接（编辑区） | `空格 sA` |
| 保存查询（DBUI 加载后的 SQL 窗口） | `空格 W` |
| 编辑绑定参数（SQL 查询窗口） | `空格 E` |
| 执行查询或可视选区（SQL 查询窗口） | `空格 S` |
| 复制光标所在单元格的值（结果窗口） | `vic` |
| 复制列名（结果窗口） | `yh` |
| 沿外键跳转（结果窗口） | `Ctrl+]` |
| 切换结果布局（结果窗口） | `空格 R` |

在查询结果中，操作符后用 `ic` 可以指定单元格。`空格 R` 回到普通文件后会重命名文件。SQL 专用的 `空格 lf` 只绑定到配置加载时的缓冲区；新开 SQL 文件时用 `空格 sf`。

| DBUI 左栏里想做什么 | 怎么按 |
| --- | --- |
| 打开条目或展开目录 | `Enter`、`o` 或双击。用垂直分屏打开按 `S`。 |
| 在同级条目间移动 | 下一个 `J`，上一个 `K`。第一个 `Ctrl+k`，最后一个 `Ctrl+j`。 |
| 进入子节点或回父节点 | 子节点 `Ctrl+n`，父节点 `Ctrl+p`。 |
| 管理条目 | `A` 添加连接，`r` 重命名，`d` 删除。 |
| 刷新或关闭 | `R` 刷新，`H` 切换详细信息，`q` 关闭。 |


</details>

### 从达梦 PARAMS 日志里复制参数

按 `空格 n` 新建空缓冲区，把下面这一条日志粘进去，再回到普通模式按 `空格 dp`。

```text
PARAMS ((1, INT, 42), (2, VARCHAR, 'alice'))
```

原来的一行会被替换成下面两行，系统剪贴板里也会有同样的文本。把日志复制到空缓冲区做这一步，就能保留原日志。

```text
42
alice
```

## 跳到定义，再改符号名

在调用处把光标放在函数名上，按 `gd` 打开定义。按 `空格 lR` 查看哪些地方引用了它。如果决定改名，回到符号上按 `空格 lr`，输入新名字并确认。**查引用是大写 `R`，改名是小写 `r`。**

碰到报错时，按 `]d` 跳下一条诊断，再按 `gl` 阅读光标处的消息。如果语言服务给出了修复建议，按 `空格 la` 选择。语言服务支持哪些操作，取决于当前文件类型和已连接的服务端。

<details>
<summary>定义、引用、格式化、诊断与符号大纲</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 回到上一条诊断 | `[d` |
| 跳到本文件第一条诊断 | `[D` |
| 跳到本文件最后一条诊断 | `]D` |
| 上一个错误 | `[e` |
| 下一个错误 | `]e` |
| 上一个警告 | `[w` |
| 下一个警告 | `]w` |
| 查看光标处的诊断消息 | `空格 ld` 或 `gl` 或 `Ctrl+w d` 或 `Ctrl+w Ctrl+d` |
| 在列表中搜索诊断 | `空格 lD` |
| 请求工作区诊断（服务端支持时） | `空格 lw` |
| 跳到定义 | `gd` |
| 跳到声明 | `gD` |
| 跳到实现 | `gI` 或 `gri` |
| 跳到类型定义 | `gy` 或 `grt` |
| 查看光标处的文档 | `K` |
| 查看函数签名（普通模式） | `gK` 或 `空格 lh` |
| 查看函数签名（插入或选择模式） | `Ctrl+s` |
| 对当前位置或选区执行代码操作 | `空格 la` 或 `gra` |
| 查看整个源文件可用的代码操作 | `空格 lA` |
| 重命名符号 | `空格 lr` 或 `grn` |
| 查找符号引用 | `空格 lR` 或 `grr` |
| 搜索工作区符号 | `空格 lG` |
| 搜索符号 | `空格 ls` |
| 打开或关闭 Aerial 符号大纲 | `空格 lS` |
| 列出文档符号（Markdown 中显示文档大纲） | `gO` |
| 格式化文件或选区 | `空格 lf` |
| 启用或刷新 CodeLens 提示 | `空格 ll` |
| 执行 CodeLens 操作 | `空格 lL` 或 `grx` |
| 查看 LSP 健康信息 | `空格 li` |
| 查看 none-ls 信息 | `空格 lI` |


</details>

## 只暂存准备提交的几行

1. 在 Git 仓库里打开有改动的文件。按 `]g` 跳到下一个改动块，按 `空格 gp` 在原处预览差异。
2. 一个块里如果有两项改动，按 `V` 选中这次要提交的几行，再按 `空格 gs`。在普通模式直接按这组键，作用范围是当前改动块。
3. 按 `空格 gg` 打开 Lazygit，在暂存区确认选中了哪些行。

<details>
<summary>查提交记录、看某行是谁改的、还原差异</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 打开 Lazygit | `空格 gg` 或 `空格 tl` |
| 列出分支 | `空格 gb` |
| 看整个仓库的提交记录 | `空格 gc` |
| 只看当前文件的提交记录 | `空格 gC` |
| 看工作区状态 | `空格 gt` |
| 看 stash | `空格 gT` |
| 在浏览器中打开当前代码位置或可视选区 | `空格 go` |
| 上一个改动块 | `[g` |
| 下一个改动块 | `]g` |
| 第一个改动块 | `[G` |
| 最后一个改动块 | `]G` |
| 行内预览当前改动块 | `空格 gp` |
| 打开当前文件的差异对比 | `空格 gd` |
| 看当前行属于哪次提交 | `空格 gl` |
| 展开这次提交的完整信息 | `空格 gL` |
| 暂存或取消暂存当前块（选区中则处理选中的行） | `空格 gs` |
| 暂存整个缓冲区 | `空格 gS` |
| 还原当前块或可视选中的行 | `空格 gr` |
| 还原整个缓冲区的差异 | `空格 gR` |
| 可视模式或操作符后指定当前改动块（例如 `vig`） | `ig` |


</details>

## 运行当前脚本或停在断点

打开一个已经命名的 Python 文件，写一行 `print(6 * 7)`，按 `Esc` 再按 `空格 r`。文件会先保存，底部打开终端，输出 `42`。程序结束后按 `q` 关闭输出窗口。这个键也支持 JavaScript、TypeScript、Shell、Lua、Go 和 Rust；在 Cargo 项目里运行的是 `cargo run`。

项目有可用的调试配置时，可以把光标放到要检查的那一行，按 `F9` 加断点，按 `F5` 开始调试。停住后，按 `F10` 执行下一步，或按 `F11` 进入函数。运行中想暂停用 `F6`。`空格 dp` 已绑定到达梦日志参数提取。

<details>
<summary>调试过程中控制执行、查看变量和表达式</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 开始或继续 | `F5` 或 `空格 dc` |
| 暂停 | `F6` |
| 切换当前行断点 | `F9` 或 `空格 db` |
| 设置条件断点 | `Shift+F9` 或 `空格 dC` |
| 清除所有断点 | `空格 dB` |
| 单步越过 | `F10` 或 `空格 do` |
| 单步进入 | `F11` 或 `空格 di` |
| 跳出当前函数 | `Shift+F11` 或 `空格 dO` |
| 运行到光标 | `空格 ds` |
| 重新开始当前栈帧 | `空格 dr` 或 `Ctrl+F5` |
| 关闭调试会话 | `空格 dq` |
| 请求终止调试会话 | `空格 dQ` 或 `Shift+F5` |
| 开关调试界面 | `空格 du` |
| 开关交互式调试命令行（REPL） | `空格 dR` |
| 查看光标处的值 | `空格 dh` |
| 输入表达式求值；可视模式下对选区求值 | `空格 dE` |

DAP 变量、调用栈、断点和监视面板里，`Enter` 或双击展开，`e` 编辑，`d` 移除，`o` 打开，`r` 送到 REPL，`w` 加入监视，`t` 切换条目，`q` 关闭窗口。操作取决于当前条目。在 REPL 里，`[[` / `]]` 跳到上一条 / 下一条提示符，插入模式下 `↑` / `↓` 翻输入历史，普通模式下 `Enter` 或 `o` 对条目执行操作。REPL 和调试控制台里单按 `G` 跳到底部并恢复自动滚动。


</details>

<details>
<summary>打开终端、保存工作会话</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 开关终端（普通、插入或终端输入模式） | `F7` 或 `Ctrl+'` |
| 浮动终端 | `空格 tf` |
| 水平终端 | `空格 th` |
| 垂直终端 | `空格 tv` |
| Node 交互环境 | `空格 tn` |
| Python 交互环境 | `空格 tp` |
| btm 系统监视器 | `空格 tt` |
| gdu 磁盘分析工具 | `空格 tu` |
| 保存整个会话 | `空格 Ss` |
| 只保存当前标签页 | `空格 St` |
| 按工作目录保存会话 | `空格 SS` |
| 恢复上次会话 | `空格 Sl` |
| 选择已存会话 | `空格 Sf` |
| 选择目录会话 | `空格 SF` |
| 恢复当前目录的会话 | `空格 S.` |
| 删除已存会话 | `空格 Sd` |
| 删除目录会话 | `空格 SD` |

在常规终端输入模式，用 `Ctrl+h`、`Ctrl+j`、`Ctrl+k`、`Ctrl+l` 分别切到左、下、上、右侧窗口。想回终端缓冲区的普通模式，先按 `Ctrl+\`，再按 `Ctrl+n`。脚本运行窗口在普通模式下按 `q` 也可关闭。


</details>

## 在文件树或其他面板里操作

同一个 `r`，在左侧文件树里可以重命名文件，在普通编辑区里会等待你输入用来替换光标处字符的字母。查键之前，先看光标停在哪个窗口。

- **从编辑区切到左侧文件树。** `空格 e` 开关文件树，`空格 o` 在文件树和编辑区之间切换焦点。光标停在目标目录上，按 `a`，输入文件名并确认，就能新建文件。
- **把搜索结果在另一个窗口打开。** 在结果上按 `Ctrl+s` 上下分屏，`Ctrl+v` 左右分屏，`Ctrl+t` 在新标签页打开。
- **用 Yazi 管理文件。** 在编辑区按 `空格 -` 从当前文件所在目录打开，按 `空格 fy` 从工作目录打开。
- **从符号大纲跳回代码。** 在大纲里选中函数，按 `Enter`。

<details>
<summary>文件搜索框和结果列表（Snacks）</summary>


`空格 ff` 打开的是 Snacks 选择器。焦点在输入框时直接打字筛选，焦点在结果列表时用普通模式移动。想看当前窗口能按什么，在列表按 `?`；在输入框先回到普通模式再按 `?`。

| 快捷键 | 在选择器里的用途 |
| --- | --- |
| `Enter` / `Shift+Enter`，`Ctrl+s` / `Ctrl+v` / `Ctrl+t` | 确认 / 选目标窗口后打开，或用水平分屏 / 垂直分屏 / 新标签页打开。结果列表也支持双击。 |
| `↑` / `↓`，`Ctrl+k` / `Ctrl+j`，`Ctrl+p` / `Ctrl+n` | 在候选里上下移动。普通模式也可用 `k` / `j`，`gg` / `G` 到首尾。 |
| `Tab` / `Shift+Tab` / `Ctrl+a` / `Ctrl+q` | 切换当前条目的选中状态并向后 / 向前移动、全选、将结果送到 quickfix。 |
| `Ctrl+u` / `Ctrl+d`，`Ctrl+b` / `Ctrl+f` | 上下滚动列表，上下滚动预览。列表里 `zt` / `zz` / `zb` 把当前项放到顶部 / 中部 / 底部。 |
| `i` / `/` / `Alt+w` | 从列表或预览回输入框 / 在输入和列表间切换 / 循环切换窗口。 |
| `Alt+h` / `Alt+i` / `Alt+f` / `Alt+p` / `Alt+m` / `Alt+d` | 开关隐藏项 / 被忽略项 / 跟随符号链接 / 预览 / 最大化 / 检查条目信息。 |
| `Ctrl+g` / `Alt+r`，`Ctrl+↑` / `Ctrl+↓` | 输入框中切换实时搜索 / 正则，上翻 / 下翻搜索历史。列表里的 `Ctrl+g` 显示路径。 |
| `Ctrl+r` 后按 `%`、`#`、`Ctrl+w`、`Ctrl+a`、`Ctrl+l`、`Ctrl+f`、`Ctrl+p` | 输入时插入当前文件名、备用文件名、光标下的词、空白分隔的词、整行、文件名或完整路径。输入时 `Ctrl+w` 删除前一个词。 |
| `Ctrl+w` 后按 `H` / `J` / `K` / `L` | 普通模式下把选择器布局移到左 / 下 / 上 / 右。 |
| `q` 或 `Esc`，`Ctrl+c` | 普通模式取消；在输入模式可用 `Ctrl+c` 直接取消。 |

有些选择器会给相同的键安排另一个动作。

| 选择器 | 专用键 |
| --- | --- |
| 缓冲区、智能文件列表 | 输入框 `Ctrl+x` 或列表 `dd` 删除选中的缓冲区。 |
| 项目 | 输入框 `Ctrl+w` 将标签页目录切到该项目。`Ctrl+f` / `Ctrl+g` / `Ctrl+r` / `Ctrl+e` 切过去并打开文件搜索 / 文本搜索 / 最近文件 / 文件树。 |
| Git 分支、状态和差异 | 分支输入框 `Ctrl+a` / `Ctrl+x` 新建 / 删除分支。状态或差异输入框 `Tab` 切换暂存，`Ctrl+r` 还原选中的差异。 |
| 键位、标记、撤销历史 | 键位输入框 `Alt+b` / `Alt+g` 切换缓冲区 / 全局映射。标记输入框 `Ctrl+x` 删除标记。撤销输入框 `Ctrl+y` / `Ctrl+Shift+y` 复制增加 / 删除的文本。 |
| Scratch、GitHub | Scratch 输入框 `Ctrl+n` / `Ctrl+x` 新建 / 删除。GitHub PR 和 issue 输入框 `Ctrl+y` 复制、`Alt+b` 在浏览器打开，列表中 `y` 也可复制。GitHub 差异预览用 `a` 添加评论、`Enter` 打开操作菜单。 |


</details>

<details>
<summary>左侧文件树（空格 e）</summary>


| 列表里的键 | 用途 |
| --- | --- |
| `l` 或 `Enter` / `h` / `Backspace` / `Z` | 展开或打开 / 收起节点 / 到上级目录 / 折叠全部目录。 |
| `a` / `d` / `r` / `m` / `c` | 新建 / 删除 / 重命名 / 移动 / 复制文件或目录。 |
| `y` / `p` / `o` | 复制所选路径 / 粘贴到当前位置 / 用系统应用打开。 |
| `H` / `I` / `P` / `u` / `.` | 显示隐藏项 / 显示忽略项 / 切换预览 / 刷新 / 聚焦当前目录。 |
| `[g` / `]g`，`[d` / `]d`，`[e` / `]e`，`[w` / `]w` | 上一个 / 下一个有 Git 改动、诊断、错误或警告的文件。 |
| `空格 /` / `Ctrl+t` / `Ctrl+c` | 在所选目录搜索文本 / 打开终端 / 更改当前标签页的工作目录。 |


</details>

<details>
<summary>Yazi 文件管理器、Neo-tree 和起始页</summary>


Yazi 窗口里，`F1` 查看 Neovim 集成键位，帮助窗口里按 `q` 或 `F1` 返回。`Ctrl+v` / `Ctrl+x` / `Ctrl+t` / `Ctrl+o` 分别在垂直分屏、水平分屏、新标签页、指定窗口打开。`Tab` 轮换已开缓冲区，`Ctrl+y` 复制相对路径，`Ctrl+q` 把选中项送到 quickfix，`Ctrl+\` 更改工作目录。`Ctrl+s` / `Ctrl+g` 分别调用搜索 / 替换集成，需要对应后端可用。

手动执行 `:Neotree` 可以打开另一套文件树。下面的键只在 Neo-tree 文件列表里使用。

| 操作 | 按键 |
| --- | --- |
| 打开和预览 | `Enter` 或双击打开，`S` / `s` / `t` 水平 / 垂直分屏 / 新标签页打开。`w` 选目标窗口，`O` 或 `Shift+Enter` 用系统应用打开，`P` 开关预览，`Ctrl+b/f` 滚动预览。 |
| 目录和来源 | `空格` 展开或收起，`h` / `l` 返回父项或收起 / 展开或打开子项，`C` 收起节点，`z` 全部收起，`Backspace` 上一级，`.` 设置根目录。`<` / `>` 或 `[b` / `]b` 切换来源，`[g` / `]g` 切到前后有 Git 修改的文件。 |
| 文件操作 | `a` / `A` 新建文件或目录 / 新建目录，`r` / `b` 重命名 / 只改主文件名。`c` / `m` 复制 / 移动，`d` 删除，`U` 从废纸篓恢复，`u` 撤销。 |
| 选择和剪贴板 | `Tab` 选择，`Ctrl+;` 清除选择，`Ctrl+Shift+i` 反选。`y` / `x` / `p` 复制 / 剪切 / 粘贴，`Ctrl+r` 清空文件剪贴板，`Y` 选择要复制的路径格式。 |
| 筛选和搜索 | `/` / `D` 模糊查文件 / 目录，`#` 模糊排序，`f/` 输入后筛选，`Ctrl+x` 清除筛选，`Ctrl+s` 快速跳转。`ff` / `fF` 查目录里的文件 / 全部文件，`fw` / `fW` 搜文本 / 含忽略项的文本。 |
| 排序 | `on` / `ot` / `os` 按名称 / 类型 / 大小，`oc` / `om` 按创建 / 修改时间，`og` / `od` 按 Git 状态 / 诊断。 |
| 窗口 | `Th` / `Tv` / `Tf` 打开水平 / 垂直 / 浮动终端。`H` 切换隐藏项，`R` 刷新，`i` 显示详情，`e` 切换自动宽度。`?` 看帮助，`f`、`o`、`T` 显示对应分组，`Esc` 取消，`q` 关闭。 |

Neo-tree 的缓冲区列表里，`d` 或 `bd` 删除缓冲区。切到 Git 状态列表后，`ga` / `gu` / `gt` 暂存 / 撤销暂存 / 切换暂存当前文件，`A` 暂存全部，`gr` 还原文件，`gc` 提交，`gU` 撤销上次提交，`gl` / `gp` 拉取 / 推送，`gg` 提交并推送。

在 `空格 h` 打开的起始页上，直接按 `n` 新建，`f` 找文件，`o` 看最近文件，`w` 搜文本，`'` 找标记，`s` 恢复上次会话，`e` 打开文件树，`y` 打开 Yazi，`c` 找配置文件，`q` 退出。光标停在条目上也可以按 `Enter`。最近文件和项目旁的提示键会随列表内容变化。


</details>

<details>
<summary>符号大纲、插件列表和工具安装窗口（Aerial、Lazy、Mason）</summary>


| 窗口 | 快捷键 |
| --- | --- |
| Aerial 大纲 | `Enter` 或双击跳到符号，`Ctrl+s` / `Ctrl+v` 在水平 / 垂直分屏打开，`p` 预览位置。`Ctrl+j` / `Ctrl+k` 边移动边预览，`[y` / `]y`、`[Y` / `]Y` 导航。 |
| Aerial 树形结构 | `h` / `l` / `o` 收起 / 展开 / 切换，`H` / `L` / `O` 递归处理。对应折叠键是 `zc` / `zo` / `za` 和 `zC` / `zO` / `zA`。`zm` / `zr` 调整层数，`zM` / `zR` 全收 / 全开，`?` 或 `g?` 看帮助，`q` 关闭。 |
| Lazy 全部插件 | `I` 安装缺少的插件，`U` 更新，`C` 检查更新，`L` 看最近更新，`X` 清理多余插件，`S` 同步，`R` 恢复锁文件版本。`H` 回列表，`D` 看调试信息，`P` 看性能，`Ctrl+s` 排序，`Ctrl+f` 过滤。 |
| Lazy 单个插件 | `[[` / `]]` 上下跳插件。`Enter` 详情，`K` 或 `gx` 查看光标处条目，`d` 差异，`gl` 日志，`gb` 构建。`i` / `u` / `c` / `r` / `x` 安装 / 更新 / 检查 / 恢复 / 删除。`,i` 检查插件，`,l` 开 Lazygit 日志，`,t` 在插件目录开终端，`Ctrl+c` 中止，`?` 帮助，`q` 关闭。 |
| Mason | `1` 到 `5` 依次查看全部、LSP、DAP、检查器、格式化器。`Enter` 展开，`i` 安装，`u` 更新当前项，`U` 全部更新，`c` / `C` 检查当前 / 全部更新，`X` 卸载，安装中 `Ctrl+c` 取消。`Ctrl+f` 按语言过滤，`g?` 帮助，`Esc` 清除过滤或关闭，`q` 关闭。 |

Lazy 列表中，检查、安装、更新、删除、查看日志和构建也支持先用可视模式选中多项。


</details>

## 调整编辑器，或查一个键怎么用

当前文件太宽，想让长行折回，按 `空格 uw`。输入时补全挡住了文字，按 `空格 uc` 只切换这个缓冲区的补全。只记得快捷键从空格开始时，按一下空格停一停，Which-key 会列出下一步可按的键。

- **记得动作名，忘了键。** 按 `空格 fk`，输入动作名，例如 `Format SQL`。
- **想知道谁定义了 `空格 sd`。** 在实际使用的窗口执行 `:verbose nmap <Space>sd`，看当前动作和定义来源。
- **同一个键在输入框里变了。** 输入文字时的 `Tab` 用 `:verbose imap <Tab>` 查。在 Codex 面板进入普通模式，再执行 `:verbose tmap <C-q>`，查到的是终端输入模式的绑定。
- **Which-key 提示有好几页。** `Ctrl+d` 向下，`Ctrl+u` 向上，`Backspace` 回上一层，`Esc` 关闭。

<details>
<summary>显示、缩进、诊断与自动补全开关</summary>


这些键都在编辑区的普通模式使用。每行写出了完整前缀，大小写对应不同的设置。

| 想做什么 | 怎么按 |
| --- | --- |
| 自动配对括号和引号 | `空格 ua` |
| 自动切换工作目录 | `空格 uA` |
| 切换深色或浅色背景 | `空格 ub` |
| 切换当前缓冲区语法高亮 | `空格 uy` |
| 开关颜色值高亮 | `空格 uz` |
| 开关专注模式 | `空格 uZ` |
| 只切换当前缓冲区的补全 | `空格 uc` |
| 切换全局默认补全 | `空格 uC` |
| 只切换当前缓冲区保存时格式化 | `空格 uf` |
| 切换全局默认保存时格式化 | `空格 uF` |
| 切换诊断显示 | `空格 ud` |
| 开关行尾的诊断文字 | `空格 uv` |
| 开关独立虚拟行诊断 | `空格 uV` |
| 切换符号列 | `空格 ug` |
| 切换折叠列 | `空格 u>` |
| 切换缩进参考线 | <code>空格 u&#124;</code> |
| 调整缩进 | `空格 ui` |
| 切换行号样式 | `空格 un` |
| 切换状态栏 | `空格 ul` |
| 切换标签栏 | `空格 ut` |
| 开关通知 | `空格 uN` |
| 收起当前通知 | `空格 uD` |
| 切换粘贴模式 | `空格 up` |
| 切换拼写检查 | `空格 us` |
| 切换标记隐藏（conceal） | `空格 uS` |
| 切换长行自动折行 | `空格 uw` |
| 开关网址高亮 | `空格 uu` |
| 开关光标下符号的引用高亮 | `空格 ur` |
| 开关自动签名帮助 | `空格 u?` |
| 开关 CodeLens | `空格 uL` |
| 切换当前缓冲区的 LSP 语义高亮 | `空格 uY` |
| 切换当前缓冲区的 LSP 内联提示 | `空格 uh` |
| 切换全局默认的 LSP 内联提示 | `空格 uH` |


</details>

<details>
<summary>安装和更新插件、工具</summary>


| 想做什么 | 怎么按 |
| --- | --- |
| 打开 Lazy 插件状态 | `空格 ps` |
| 安装缺少的插件 | `空格 pi` |
| 检查插件更新 | `空格 pu` |
| 更新插件 | `空格 pU` |
| 同步插件（安装、清理、更新） | `空格 pS` |
| 打开 Mason 工具列表 | `空格 pm` |
| 更新 Mason 管理的已配置工具 | `空格 pM` |
| 一起更新 Lazy 和 Mason 管理的包 | `空格 pa` |
| 打开 AstroNvim 起始页 | `空格 h` |


</details>

<details>
<summary>查看当前缓冲区或特定模式的全部映射</summary>


| 命令 | 看什么 |
| --- | --- |
| `:verbose nmap <Space>sd` | 查看普通模式下 `空格 sd` 的动作和定义来源。 |
| `:nmap <buffer>` / `:xmap <buffer>` | 查看当前文件或面板的普通 / 可视模式局部映射。 |
| `:verbose imap <Tab>` / `:verbose tmap <C-q>` | 查看插入模式的补全键 / 当前终端窗口的 `Ctrl+q`。 |
| `:omap` / `:smap` / `:cmap` | 分别查看操作符等待、选择和命令行模式的映射。 |
| `:help index` | 打开本机版本的原生命令索引。光标停在帮助标签上按 `Ctrl+]` 看详解，`Ctrl+t` 返回。 |


</details>

## 原生键位与文件类型索引

在 Markdown 文件按 `]]` 会跳到下一节，在 SQL 文件按同样的键会找下一个 `BEGIN`。先在下面按用途查；需要确认当前文件的实际行为时，用 `:nmap <buffer>` 查局部绑定。Neovim 帮助里的 `<Leader>` 在这台 Mac 上是空格，`<LocalLeader>` 是逗号。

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

下面按这台 Mac 安装的 0.12.7 帮助索引列出按键。展开一个分组，在本机帮助中可按组查到每个键的说明。内置行为和前面表格相遇时，以当前模式、当前缓冲区的映射为准。例如，普通编辑区里的 `Ctrl+l` 切换到右侧窗口，而原生命令的说明是重绘屏幕。每组括号里的帮助命令可以在本机离线查看。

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

下面是同一版本自带的文件类型插件在空缓冲区注册的局部键。表中沿用 Neovim 记号，`<C-W>` 表示 `Ctrl+w`，开头的逗号是本机的 `<LocalLeader>`。同一键在不同文件类型中可能调用不同动作，打开实际文件后用 `:verbose nmap <buffer> [[` 这样的命令看定义。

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
