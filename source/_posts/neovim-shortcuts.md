---
title: Neovim 常用快捷键
date: 2026-11-17 19:55:38
updated: 2026-12-02 21:50:00
categories:
  - 开发工具
tags:
  - Neovim
  - AstroNvim
  - Codex
description: 我这台 Mac 的 Neovim 快捷键速查，按编辑、搜索、SQL、Git、调试和插件面板整理，附模式与本机查键方法。
article:
  ai_label: generated
---

我这套 Neovim 用的是 AstroNvim，`<Leader>` 设成了空格。下文的 `空格 ff` 是依次按空格、`f`、`f`，`Ctrl+z` 则是同时按。表里的键位默认在普通模式下使用。记不清空格后面接什么时，可以按下空格等一下，让 Which-key 显示提示。

这份速查按 2026 年 12 月 2 日这台 Mac 的 Neovim 0.12.7 整理。`<LocalLeader>` 是逗号。表里保留大小写，像 `空格 af` 和 `空格 aF` 就是两个动作。同一组里用斜线分开的键位，按顺序对应右栏的用途。

<!-- more -->

## 找文件和切换缓冲区

| 快捷键 | 用途 |
| --- | --- |
| `空格 ff` | 按文件名找文件。 |
| `空格 fw` | 在项目里搜文本，适合找某个函数的调用处。 |
| `空格 fb` | 从已打开的缓冲区里选一个。 |
| `[b` / `]b` | 切到上一个 / 下一个缓冲区。 |
| `空格 e` / `空格 o` | 开关文件树 / 在文件树和编辑区之间切换焦点。 |
| `空格 -` / `空格 fy` | 在 Yazi 中打开当前文件所在目录 / 当前工作目录。 |
| `空格 w` / `空格 c` | 保存文件 / 关闭当前缓冲区。 |

## 编辑和跳转

| 快捷键 | 用途 |
| --- | --- |
| `u` / `Ctrl+r` | 撤销 / 重做。 |
| `/`，再用 `n` / `N` | 在当前文件搜索，跳到下一个 / 上一个匹配。 |
| `v` / `V` | 进入可视模式，按字符 / 按整行选择。 |
| `vaf` | 光标在函数里时，选中整个函数，包括签名和函数体。 |
| `[f` / `]f` | 跳到上一个 / 下一个函数的开头。 |
| `gcc` / `gc` | 切换当前行的注释 / 在可视模式下切换选中行的注释。 |
| `[d` / `]d` | 跳到上一个 / 下一个诊断。 |
| `空格 lf` | 语言服务支持时格式化缓冲区。SQL 有专用的 `空格 sf`。 |
| `空格 gg` | 打开 Lazygit，查看改动或暂存文件。 |

函数选区和函数跳转依赖当前语言的 Tree-sitter 解析器及其函数查询。

## 在 Neovim 里用 Codex

Sidekick 把 Codex CLI 打开在右侧，面板占 Neovim 总宽度的 40%。 快捷键和面板宽度的设置见 [dotfiles 中的 Sidekick 配置](https://github.com/guangl/dotfiles/blob/b19a74561b5bfb76524853292f5bedcf6fd769e3/home/dot_config/nvim/lua/plugins/sidekick.lua)。

| 在哪里按 | 快捷键 | 用途 |
| --- | --- | --- |
| 编辑区 | `空格 aa` | 打开或收起 Codex 面板。 |
| 编辑区 | `空格 af` | 把当前文件的引用放进 Codex 输入框。 |
| 编辑区 | `空格 aF`（大写 `F`） | 把光标所在函数的源码放进输入框，焦点切到 Codex。 |
| 编辑区，可视模式 | `空格 av` | 把选中的代码放进输入框。 |
| Codex 面板 | `Ctrl+z` | 切回编辑区，右侧面板继续显示。 |
| Codex 面板 | `Ctrl+.` | 收起面板，会话继续运行。用 `空格 aa` 可以再打开。 |

问一个函数时，把光标放在函数里，按 `空格 aF`，然后在输入框补一句「这段代码在输入为空时会返回什么？」最后按 `Enter` 提交。遇到嵌套函数，快捷键会取光标所在的最内层函数。

如果终端没识别 `Ctrl+.`，在 Codex 输入状态下先按 `Ctrl+q` 进入终端缓冲区的普通模式，再按 `q` 收起面板。临时想把面板调到 45 列，可以在按完 `Ctrl+q` 后执行 `:vertical resize 45`。

在 Sidekick 面板里，`Ctrl+b` 选缓冲区，`Ctrl+f` 选文件，终端输入状态下按 `Ctrl+p` 可插入提示词或上下文。普通模式下，`q` 或 `Ctrl+q` 收起面板，`Enter` 向终端发送回车。分屏方向上有相邻窗口时，可用 `Ctrl+h/j/k/l` 切过去。

## SQL、达梦日志和运行脚本

查一段 SQL 时，我先用 `:SqlDatabase` 给当前缓冲区选连接，再选中要看的几行，按 `空格 se` 看估算计划。直接在普通模式按同一组键，范围会变成整个文件。默认连接是临时 DuckDB，也可以选择 DuckDB 文件或输入 PostgreSQL 连接。

| 快捷键 | 在哪里按 | 用途 |
| --- | --- | --- |
| `空格 sq` | 普通 / 可视 | 执行整个缓冲区 / 选中的行。 |
| `空格 se` | 普通 / 可视 | 对相同范围做 `EXPLAIN`，查看估算计划。 |
| `空格 sa` | 普通 / 可视 | 做 `EXPLAIN ANALYZE`，数据库会实际执行语句。 |
| `空格 sj` | 普通 / 可视 | 以 JSON 格式查看估算计划。 |
| `空格 sf` / `空格 sd` | 普通 | 用 sql-formatter 格式化整份 SQL / 为当前缓冲区选格式化方言。 |
| `空格 su` / `空格 sA` | 普通 | 开关 DBUI 数据库管理器 / 添加并保存连接。 |
| `空格 W` / `空格 E` / `空格 S` | DBUI 加载后的 SQL 查询窗口 | 保存查询 / 编辑绑定参数 / 执行查询。可视模式下 `空格 S` 执行选区。 |
| `空格 dp` | 普通，缓冲区内容以 `PARAMS (` 一类的记录开头 | 按日志出现顺序取出参数值，每行一个，**替换当前缓冲区并复制到系统剪贴板**。想保留原文，可以先在临时缓冲区里按。 |
| `空格 r` | 普通，已命名的代码文件 | 自动保存修改，在底部终端运行。支持 Python、JavaScript、TypeScript、Shell、Lua、Go、Rust。Cargo 项目运行 `cargo run`。 |
| `q` | 运行输出窗口 | 普通模式下关闭输出。程序结束后，在终端输入状态下也能按 `q` 关闭。 |
| `空格 mp` | Markdown 文件 | 在右边打开或收起实时预览。 |
| `空格 ms` | 普通，先用 `/` 搜索 | 把主光标移到第一个匹配，在其余非空匹配处添加光标。改完后回到普通模式按 `Esc` 清掉虚拟光标。 |

本机 `空格 sd` 最终绑定到方言选择器。比如切到 PostgreSQL 连接后，想让格式化也按 PostgreSQL 语法处理，还要在这里选 `postgresql`。新开 SQL 文件时，用 `空格 sf` 格式化最直接。`空格 lf` 的 SQL 专用绑定只在加载配置时的那个缓冲区设置，其他缓冲区要看语言服务。[查看本机按下空格、s 后的 Which-key 菜单截图](which-key-sql.webp)

### 同时改所有搜索结果

比如文件里散落着好几处 `old_name`，先输入 `/old_name` 并回车，再按 `空格 ms`。这时 `ciw` 可以把各处的单词一起换掉。第一次 `Esc` 从插入回普通模式，再按一次才会清掉其他光标。

| 模式 | 多个光标一起响应的键 |
| --- | --- |
| 移动 | 各模式可用方向键、`Home`、`End`、`Ctrl+←/→`。普通和可视模式支持 `h/j/k/l`、`0`、`^`、`$`、`_`、`+`、`-`、空格、退格、回车、竖线，以及 `w/W`、`e/E`、`b/B`、`ge/gE`、`f/F`、`t/T`、`%`。普通模式还支持 `gg` / `G`。 |
| 普通 | `i/I`、`a/A`、`o/O`、`R` 进入编辑，`v` 开始选择。`x/X`、`Delete`、`d/dd/D` 删除，`c/cc/C/s` 修改，`r` 替换字符，`y/yy` 复制，`p/P` 粘贴。`>>` / `<<` 缩进，`J/gJ` 合并行，`.` 重复。`u` 撤销时也会退出多光标。 |
| 可视 | `o` 换到选区另一端，`iw/aw`、`iW/aW` 选词，`i` 或 `a` 后接引号、反引号、`b`、`B`、`>`、`t` 可选配对内容。`c` 修改，`y` 复制，`d` 或 `Delete` 删除，`<` / `>` 缩进，`J/gJ` 合并，`~`、`u/U`、`g~/gu/gU` 改大小写。 |
| 插入、替换 | `Backspace`、`Delete`、`Enter`、`Tab` 编辑，`Ctrl+w` 删除前一个词，`Ctrl+t/d` 调缩进，`Ctrl+n/p` 或 `Ctrl+x` 系列调用补全。插入模式下 `Insert` 转替换模式。 |

### 数据库面板

| 在哪里按 | 快捷键 | 用途 |
| --- | --- | --- |
| DBUI 左栏 | `Enter`、`o`、双击 / `S` | 展开或打开条目 / 用垂直分屏打开。 |
| DBUI 左栏 | `J` / `K`，`Ctrl+j` / `Ctrl+k` | 下一个 / 上一个同级条目，到最后 / 第一个同级条目。 |
| DBUI 左栏 | `Ctrl+p` / `Ctrl+n` | 到父节点 / 子节点。 |
| DBUI 左栏 | `A` / `r` / `d` | 添加连接 / 重命名 / 删除当前条目。 |
| DBUI 左栏 | `R` / `H` / `q` | 刷新 / 开关详细信息 / 关闭面板。 |
| 查询结果 | `vic` / `yh` / `Ctrl+]` | 复制单元格值 / 复制列名 / 沿外键跳转。操作符后可用 `ic` 指定单元格。 |
| 查询结果 | `空格 R` | 切换结果布局。在普通文件里同一键位会重命名文件。 |

## 找文件、搜文本和打开窗口

下面同一格中的每个后缀都要单独从空格开始。例如“`ff` / `fF`”分别是 `空格 ff` 和 `空格 fF`。

| 空格后的键 | 打开什么 |
| --- | --- |
| `ff` / `fF` / `fg` | 文件列表 / 包括隐藏和被忽略的文件 / Git 文件。 |
| `fw` / `fW` / `fc` / `fl` | 在项目搜文本 / 连隐藏和被忽略的文件也搜 / 搜光标下的词 / 搜当前缓冲区里的行。 |
| `fb` / `fo` / `fO` / `fs` | 已打开的缓冲区 / 最近文件 / 当前目录的最近文件 / 合并缓冲区、最近文件和项目文件。 |
| `fa` / `fp` / `fy` | AstroNvim 配置文件 / 项目 / 在 Yazi 中打开当前工作目录。 |
| `fh` / `fm` / `fC` / `fk` | Neovim 帮助 / man 手册 / 命令 / 按键映射。 |
| `f'` / `fr` / `fu` | 标记 / 寄存器 / 撤销历史。 |
| `fn` / `ft` / `fT` | 通知 / 配色方案 / TODO 注释。 |
| `f` 再按 `Enter` | 恢复上一次选择器搜索。 |
| `h` / `n` / `R` | 打开起始页 / 新建空缓冲区 / 重命名当前文件。 |
| `bb` / `bd` | 在顶栏按提示字母选择缓冲区，分别切过去 / 关闭它。 |
| `b\` / <code>b&#124;</code> | 选择顶栏缓冲区，在水平 / 垂直分屏打开。 |
| `bp` | 返回上次使用的缓冲区。按顶栏顺序前后切换用 `[b` / `]b`。 |
| `bl` / `br` / `bc` / `bC` | 关闭左侧 / 右侧 / 除当前以外 / 全部缓冲区。 |
| `bse` / `bsr` / `bsp` / `bsi` / `bsm` | 按扩展名 / 相对路径 / 完整路径 / 缓冲区编号 / 最近使用时间排序。 |
| `w` / `c` / `C` | 保存 / 关闭当前缓冲区 / 强制关闭当前缓冲区。 |
| `q` / `Q` | 关闭当前窗口 / 退出所有窗口。有未保存改动时会询问。 |
| `xq` / `xl` | 打开 quickfix 列表 / 当前窗口的位置列表。 |

| 直接按，不加空格 | 用途 |
| --- | --- |
| `\` / <code>&#124;</code> | 水平 / 垂直分屏。 |
| `Ctrl+h` / `Ctrl+j` / `Ctrl+k` / `Ctrl+l` | 切到左 / 下 / 上 / 右侧窗口，常规终端输入模式也可用。 |
| `Ctrl+↑` / `Ctrl+↓` / `Ctrl+←` / `Ctrl+→` | 减少 / 增加窗口高度，减少 / 增加窗口宽度，每次两格。 |
| `<b` / `>b`，`[t` / `]t` | 将缓冲区标签左移 / 右移，切到上一个 / 下一个标签页。 |
| `Ctrl+s` / `Ctrl+q` | 普通模式下强制写入已修改文件 / 强制关闭窗口。可视模式下 `Ctrl+s` 也可写入。 |

## 编辑、补全和代码结构

| 模式 | 快捷键 | 用途 |
| --- | --- | --- |
| 普通、可视 | `j` / `k` | 按屏幕上的折行下移 / 上移，前面带数字时按文件行数移动。 |
| 普通 | `Ctrl+d` / `Ctrl+u`，`n` / `N` | 下翻 / 上翻半屏，沿搜索方向 / 反向找匹配；移动后光标所在行居中。 |
| 普通 | `gco` / `gcO` | 在下方 / 上方新开一行注释并开始输入。 |
| 普通、可视 | `空格 /` | 注释或取消注释当前行 / 选中的行。普通模式也可以用 `gc` 接动作，例如 `gcip` 切换整段注释。 |
| 可视 | `Tab` / `Shift+Tab` | 增加 / 减少缩进，保留选区。 |
| 插入 | `jk` 或 `jj` | 在 300 毫秒内连按，回到普通模式。 |
| 插入 | `Ctrl+空格` / `Ctrl+e` | 呼出补全，再按可显示或隐藏说明 / 收起补全。 |
| 插入 | `Ctrl+n` / `Ctrl+p`，`Ctrl+j` / `Ctrl+k`，`↓` / `↑` | 选择下一项 / 上一项。菜单关闭时 `Ctrl+n/p` 也能触发补全。 |
| 插入 | `Enter` / `Ctrl+y` | 接受已选候选 / 选择并接受候选。 |
| 插入、选择 | `Tab` / `Shift+Tab` | 有候选时前后选择；在代码片段中前后跳占位符。 |
| 插入 | `Ctrl+u` 或 `Ctrl+b` / `Ctrl+d` 或 `Ctrl+f` | 补全说明向上 / 向下滚动。 |
| 插入 | `Alt+e` / `Backspace` | 选择位置快速包裹已有文本 / 在空的配对符之间一起删除两侧符号。括号和引号按语言规则自动配对。 |
| 命令行 | `Tab` / `Shift+Tab` | 在 `:` 命令的原生候选中前后选择。命令行补全由 Neovim 和 Noice 显示。 |

Tree-sitter 的文本对象可以接在 `v`、`d`、`c` 或 `y` 后面。例如 `vaf` 选整个函数，`cif` 只改函数内部。具体能识别哪些结构取决于当前语言的解析器与查询。

| 键位 | 对应的代码结构 |
| --- | --- |
| `af` / `if`，`ac` / `ic`，`ak` / `ik` | 整个函数 / 函数内部，整个类 / 类内部，整个代码块 / 块内部。 |
| `aa` / `ia`，`ao` / `io`，`a?` / `i?` | 整个参数 / 参数内部，整个循环 / 循环内部，整个条件结构 / 条件内部。 |
| `an` / `in`，`[n` / `]n`，`[N` / `]N` | 选父 / 子语法节点；可视模式下移到前 / 后一个节点，或前 / 后一个同级节点。 |
| `ai` / `ii`，`[i` / `]i` | 选择包含边界 / 内部的作用域，跳到作用域顶部 / 底部。 |
| `[f` / `]f`，`[k` / `]k`，`[a` / `]a` | 上一个 / 下一个函数、代码块、参数的开头。后缀改成大写 `F`、`K`、`A` 就跳到结尾。 |
| `<F` / `>F`，`<K` / `>K`，`<A` / `>A` | 普通模式下，与前一个 / 后一个函数、代码块或参数交换位置。 |
| `[y` / `]y`，`[Y` / `]Y` | Aerial 的前一个 / 后一个符号，大写沿树向上找。 |
| `[T` / `]T`，`[r` / `]r` | 前一条 / 后一条 TODO，光标下符号的前一处 / 后一处引用。 |


## 语言服务、诊断和 Git

要改一个符号名，可以先用 `gd` 看定义，用 `空格 lR` 看引用，再按 `空格 lr` 重命名。下面的 LSP 功能随缓冲区和服务端能力启用，例如格式化需要服务端提供格式化能力。

| 快捷键 | 用途 |
| --- | --- |
| `gd` / `gD` / `gI` / `gy` | 跳到定义 / 声明 / 实现 / 类型定义。 |
| `K` / `gK`，`空格 lh` | 悬停文档 / 函数签名；`空格 lh` 也是签名帮助。插入或选择模式下可按 `Ctrl+s` 看签名。 |
| `空格 la` / `空格 lA` | 对当前位置或可视选区执行代码操作 / 查看源文件级操作。 |
| `空格 lr` / `空格 lR` / `空格 lG` | 重命名符号 / 查找引用 / 搜索工作区符号。 |
| `空格 ls` / `空格 lS` / `gO` | 搜索符号 / 开关 Aerial 大纲 / 列出文档符号。Markdown 中 `gO` 打开文档大纲。 |
| `空格 lf` / `空格 ll` / `空格 lL` | 格式化文件或选区 / 启用或刷新 CodeLens / 执行 CodeLens。 |
| `空格 li` / `空格 lI` | 查看 LSP 健康信息 / 查看 none-ls 信息。 |
| `空格 ld` 或 `gl` / `空格 lD` / `空格 lw` | 显示光标处的诊断 / 搜索诊断 / 请求工作区诊断（服务端支持时）。`Ctrl+w d` 和 `Ctrl+w Ctrl+d` 也可查看光标处的诊断。 |
| `[d` / `]d`，`[D` / `]D` | 上一条 / 下一条诊断，本缓冲区第一条 / 最后一条诊断。 |
| `[e` / `]e`，`[w` / `]w` | 上一个 / 下一个错误，上一个 / 下一个警告。 |
| `gra` / `grn` / `grr` / `gri` / `grt` / `grx` | Neovim 自带的代码操作 / 重命名 / 引用 / 实现 / 类型定义 / 执行 CodeLens。 |

Git 项目里的文件还会加载 Gitsigns。这里的“块”指一段连续的差异。在可视模式选几行再按 `空格 gs`，可以只暂存这几行。

| 快捷键 | 用途 |
| --- | --- |
| `空格 gb` / `空格 gc` / `空格 gC` | 查看分支 / 整个仓库的提交 / 当前文件的提交。 |
| `空格 gt` / `空格 gT` / `空格 go` | 查看工作区状态 / stash / 在浏览器打开代码位置，`go` 带空格时也支持可视选区。 |
| `空格 gg` 或 `空格 tl` | 开关 Lazygit 终端。 |
| `[g` / `]g`，`[G` / `]G` | 到前一个 / 后一个差异块，或到第一个 / 最后一个差异块。 |
| `空格 gp` / `空格 gd` | 行内预览当前差异块 / 打开文件差异对比。 |
| `空格 gl` / `空格 gL` | 查看当前行的提交归属 / 完整提交信息。 |
| `空格 gs` / `空格 gS` | 暂存或取消暂存当前块 / 暂存整个缓冲区。 |
| `空格 gr` / `空格 gR` | 还原当前块（可视模式可指定行）/ 还原整个缓冲区的差异。 |
| `ig` | 可视模式或操作符后指定当前差异块，例如 `vig` 选中整块。 |

## 调试、终端和会话

| 普通模式快捷键 | 用途 |
| --- | --- |
| `F5` 或 `空格 dc`，`F6` | 启动或继续调试，暂停调试。本机的 `空格 dp` 已用于提取达梦参数。 |
| `F9` 或 `空格 db`，`Shift+F9` 或 `空格 dC` | 切换普通断点，设置条件断点。`空格 dB` 清除所有断点。 |
| `F10` 或 `空格 do`，`F11` 或 `空格 di`，`Shift+F11` 或 `空格 dO` | 单步越过、进入、跳出。 |
| `空格 ds` / `空格 dr`（`Ctrl+F5`） | 运行到光标处 / 重新开始当前栈帧。 |
| `空格 dq` / `空格 dQ`（`Shift+F5`） | 关闭调试会话 / 请求终止会话。 |
| `空格 du` / `空格 dR` / `空格 dh` / `空格 dE` | 开关调试界面 / 开关 REPL / 查看光标处的值 / 输入表达式求值。选中代码再按 `空格 dE` 会对选区求值。 |
| `F7` 或 `Ctrl+'` | 开关终端，普通、插入和终端输入模式下都可用。 |
| `空格 tf` / `空格 th` / `空格 tv` | 打开浮动 / 水平 / 垂直终端。 |
| `空格 tn` / `空格 tp` / `空格 tt` / `空格 tu` | 打开 Node / Python 交互环境、btm 系统监视器、gdu 磁盘分析工具。 |
| `空格 Ss` / `空格 St` / `空格 SS` | 保存整个会话 / 当前标签页会话 / 当前工作目录的会话。 |
| `空格 Sl` / `空格 Sf` / `空格 SF` / `空格 S.` | 恢复上次会话 / 选择已存会话 / 选择目录会话 / 恢复当前目录会话。 |
| `空格 Sd` / `空格 SD` | 删除已存会话 / 目录会话。 |

DAP 变量、调用栈、断点和监视面板里，`Enter` 或双击展开，`e` 编辑，`d` 移除，`o` 打开，`r` 送到 REPL，`w` 加入监视，`t` 切换条目，`q` 关闭窗口。操作取决于当前条目。在 REPL 里，`[[` / `]]` 跳到上一条 / 下一条提示符，插入模式下 `↑` / `↓` 翻输入历史，普通模式下 `Enter` 或 `o` 对条目执行操作。REPL 和调试控制台里单按 `G` 跳到底部并恢复自动滚动。

## 显示开关和插件管理

这一组都从空格开始。比如只想关掉当前文件的自动补全，按 `空格 uc`；要改全局默认值，按 `空格 uC`。

| 空格后的键 | 用途 |
| --- | --- |
| `ua` / `uA` | 开关自动配对 / 自动切换工作目录。 |
| `ub` / `uy` / `uz` / `uZ` | 切换深浅背景 / 当前缓冲区语法高亮 / 颜色值高亮 / 专注模式。 |
| `uc` / `uC`，`uf` / `uF` | 开关补全、保存时格式化。每对的小写作用于当前缓冲区，大写作用于全局默认。 |
| `ud` / `uv` / `uV` | 切换诊断显示 / 行尾诊断文字 / 独立虚拟行诊断。 |
| `ug` / `u>` / <code>u&#124;</code> | 切换符号列 / 折叠列 / 缩进参考线。 |
| `ui` / `un` / `ul` / `ut` | 调整缩进 / 切换行号样式 / 开关状态栏 / 开关标签栏。 |
| `uN` / `uD` | 开关通知 / 收起当前通知。 |
| `up` / `us` / `uS` / `uw` | 开关粘贴模式 / 拼写检查 / 标记隐藏（conceal）/ 自动折行。 |
| `uu` / `ur` | 开关网址高亮 / 光标下符号的引用高亮。 |
| `u?` / `uL` / `uY` | 开关自动签名帮助 / CodeLens / 当前缓冲区的 LSP 语义高亮。 |
| `uh` / `uH` | 开关当前缓冲区 / 全局的 LSP 内联提示。 |
| `ps` / `pi` / `pu` / `pU` / `pS` | 打开 Lazy 状态 / 安装缺少的插件 / 检查更新 / 更新插件 / 同步安装、清理和更新。 |
| `pm` / `pM` / `pa` | 打开 Mason / 更新 Mason 管理的已配置工具 / 一起更新 Lazy 和 Mason 管理的包。 |


## 选择器和文件树里怎么按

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

### 空格 e 打开的 Snacks 文件树

| 列表里的键 | 用途 |
| --- | --- |
| `l` 或 `Enter` / `h` / `Backspace` / `Z` | 展开或打开 / 收起节点 / 到上级目录 / 折叠全部目录。 |
| `a` / `d` / `r` / `m` / `c` | 新建 / 删除 / 重命名 / 移动 / 复制文件或目录。 |
| `y` / `p` / `o` | 复制所选路径 / 粘贴到当前位置 / 用系统应用打开。 |
| `H` / `I` / `P` / `u` / `.` | 显示隐藏项 / 显示忽略项 / 切换预览 / 刷新 / 聚焦当前目录。 |
| `[g` / `]g`，`[d` / `]d`，`[e` / `]e`，`[w` / `]w` | 上一个 / 下一个有 Git 改动、诊断、错误或警告的文件。 |
| `空格 /` / `Ctrl+t` / `Ctrl+c` | 在所选目录搜索文本 / 打开终端 / 更改当前标签页的工作目录。 |

### Yazi、Neo-tree 和起始页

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

在 `空格 h` 打开的起始页上，直接按 `n` 新建，`f` 找文件，`o` 看最近文件，`w` 搜文本，`'` 找标记，`s` 恢复上次会话，`e` 打开文件树，`y` 打开 Yazi，`c` 找配置文件，`q` 退出。光标停在条目上也可以按 `Enter`。最近文件和项目旁的提示键会随列表内容变化。

### 大纲、插件和工具安装窗口

| 窗口 | 快捷键 |
| --- | --- |
| Aerial 大纲 | `Enter` 或双击跳到符号，`Ctrl+s` / `Ctrl+v` 在水平 / 垂直分屏打开，`p` 预览位置。`Ctrl+j` / `Ctrl+k` 边移动边预览，`[y` / `]y`、`[Y` / `]Y` 导航。 |
| Aerial 树形结构 | `h` / `l` / `o` 收起 / 展开 / 切换，`H` / `L` / `O` 递归处理。对应折叠键是 `zc` / `zo` / `za` 和 `zC` / `zO` / `zA`。`zm` / `zr` 调整层数，`zM` / `zR` 全收 / 全开，`?` 或 `g?` 看帮助，`q` 关闭。 |
| Lazy 全部插件 | `I` 安装缺少的插件，`U` 更新，`C` 检查更新，`L` 看最近更新，`X` 清理多余插件，`S` 同步，`R` 恢复锁文件版本。`H` 回列表，`D` 看调试信息，`P` 看性能，`Ctrl+s` 排序，`Ctrl+f` 过滤。 |
| Lazy 单个插件 | `[[` / `]]` 上下跳插件。`Enter` 详情，`K` 或 `gx` 查看光标处条目，`d` 差异，`gl` 日志，`gb` 构建。`i` / `u` / `c` / `r` / `x` 安装 / 更新 / 检查 / 恢复 / 删除。`,i` 检查插件，`,l` 开 Lazygit 日志，`,t` 在插件目录开终端，`Ctrl+c` 中止，`?` 帮助，`q` 关闭。 |
| Mason | `1` 到 `5` 依次查看全部、LSP、DAP、检查器、格式化器。`Enter` 展开，`i` 安装，`u` 更新当前项，`U` 全部更新，`c` / `C` 检查当前 / 全部更新，`X` 卸载，安装中 `Ctrl+c` 取消。`Ctrl+f` 按语言过滤，`g?` 帮助，`Esc` 清除过滤或关闭，`q` 关闭。 |


Neo-tree 的缓冲区列表里，`d` 或 `bd` 删除缓冲区。切到 Git 状态列表后，`ga` / `gu` / `gt` 暂存 / 撤销暂存 / 切换暂存当前文件，`A` 暂存全部，`gr` 还原文件，`gc` 提交，`gU` 撤销上次提交，`gl` / `gp` 拉取 / 推送，`gg` 提交并推送。

Lazy 列表中，检查、安装、更新、删除、查看日志和构建也支持先用可视模式选中多项。

## 原生按键和文件类型

| 想做什么 | 怎么按 |
| --- | --- |
| 移动、编辑 | 普通模式 `w` / `b` 前后跳词，`0` / `$` 到行首 / 行尾，`gg` / `G` 到文件首尾。`i` / `a` 在光标前 / 后插入，`dd` 剪切整行，`yy` 复制整行，`Y` 复制到行尾，`p` / `P` 在光标后 / 前粘贴，`.` 重复上次修改。 |
| 组合操作 | `ciw` 改当前词，`di"` 删引号里的内容，`yap` 复制整段，`Ctrl+v` 按列选择。`[空格` / `]空格` 在上方 / 下方加空行。 |
| 搜索和重复 | `/` / `?` 向后文 / 前文搜索，选中文字后按 `*` / `#` 向后文 / 前文找选区。`&` 沿用标志重复上次替换。按整行选择后用 `@{寄存器}` / `Q` 在各行执行指定 / 最近录制的宏。 |
| 匹配与打开 | `%` / `g%` 沿两个方向跳到配对项，`[%` / `]%` 跳到外层配对边界，可视模式用 `a%` 选配对结构。`gx` 用系统应用打开路径或网址。 |
| 列表间跳转 | `[q` / `]q` 前后跳 quickfix 条目，`[Q` / `]Q` 跳首尾，`[ Ctrl+q` / `] Ctrl+q` 按文件跳。换成 `l`、`L`、`Ctrl+l` 可跳位置列表。`[a` / `]a`、`[A` / `]A` 前后或首尾跳参数列表；有 Tree-sitter 参数映射的文件优先跳代码参数。`[B` / `]B` 跳缓冲区首尾，`[ Ctrl+t` / `] Ctrl+t` 前后跳预览标签匹配。 |
| 终端和命令行 | 常规终端输入模式用 `Ctrl+\` 再 `Ctrl+n` 回普通模式，改按 `Ctrl+o` 则临时执行一个普通模式命令。支持 shell 提示符标记的终端里，`[[` / `]]` 跳前后提示符。命令行里 `Ctrl+f` 打开历史窗口。 |

SQL 文件另有一套原生局部键。在普通或可视模式，`[[` / `]]` 找前后 `BEGIN`，`[]` / `][` 找前后 `END`，`[{` / `]}` 找数据库对象定义，`["` / `]"` 找注释块。原生 SQL 全能补全中，`Ctrl+c` 后按 `t` / `v` / `p` / `c` 找表 / 视图 / 过程 / 列，`l` / `L` 处理逗号分隔的列名，`R` 重置缓存。后缀 `k`、`f`、`o`、`T`、`s`、`a` 分别选关键字、函数、选项、类型、语句、语法项；左右方向键可在表和列之间进出。

在 Markdown 里，`[[` / `]]` 跳上一节 / 下一节。Python 里的 `[m` / `]m` 跳函数开头，`[M` / `]M` 跳函数结尾。文件类型改变时，这些局部映射也会改变。

## 怎么查当前窗口真正生效的键

按 `空格 fk` 可以按名称或键位搜索。Which-key 弹窗中，`Ctrl+d` / `Ctrl+u` 向下 / 向上翻页，`Backspace` 回上一层，`Esc` 关闭。想知道两个插件谁接管了同一组键，可以在**实际使用的窗口**执行下面的命令。

| 命令 | 看什么 |
| --- | --- |
| `:verbose nmap <Space>sd` | 查看普通模式下 `空格 sd` 的动作和定义来源。 |
| `:nmap <buffer>` / `:xmap <buffer>` | 查看当前文件或面板的普通 / 可视模式局部映射。 |
| `:verbose imap <Tab>` / `:verbose tmap <C-q>` | 查看插入模式的补全键 / 当前终端窗口的 `Ctrl+q`。 |
| `:omap` / `:smap` / `:cmap` | 分别查看操作符等待、选择和命令行模式的映射。 |
| `:help index` | 打开本机版本的原生命令索引。光标停在帮助标签上按 `Ctrl+]` 看详解，`Ctrl+t` 返回。 |

### 按模式查原生命令

下面按这台 Mac 安装的 0.12.7 帮助索引列出按键。展开一个分组，在本机帮助中可按组查到每个键的说明。内置行为和前面表格相遇时，以当前模式、当前缓冲区的映射为准。例如，普通编辑区里的 `Ctrl+l` 切换到右侧窗口，而原生命令的说明是重绘屏幕。每组括号里的帮助命令可以在本机离线查看。


<details>
<summary>插入模式（:help insert-index）</summary>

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

<p><code>CTRL-X CTRL-D</code>、<code>CTRL-X CTRL-E</code>、<code>CTRL-X CTRL-F</code>、<code>CTRL-X CTRL-I</code>、<code>CTRL-X CTRL-K</code>、<code>CTRL-X CTRL-L</code>、<code>CTRL-X CTRL-N</code>、<code>CTRL-X CTRL-O</code>、<code>CTRL-X CTRL-P</code>、<code>CTRL-X CTRL-R</code>、<code>CTRL-X CTRL-S</code>、<code>CTRL-X CTRL-T</code></p>
<p><code>CTRL-X CTRL-Y</code>、<code>CTRL-X CTRL-U</code>、<code>CTRL-X CTRL-V</code>、<code>CTRL-X CTRL-Z</code>、<code>CTRL-X CTRL-]</code>、<code>CTRL-X s</code></p>

</details>

<details>
<summary>插入模式的原生补全菜单（:help popupmenu-keys）</summary>

<p><code>CTRL-E</code>、<code>CTRL-Y</code>、<code>CTRL-L</code>、<code>&lt;CR&gt;</code>、<code>&lt;BS&gt;</code>、<code>CTRL-H</code>、<code>&lt;Up&gt;</code>、<code>&lt;Down&gt;</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;PageDown&gt;</code></p>

</details>

<details>
<summary>普通模式（:help normal-index）</summary>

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

<p><code>a"</code>、<code>a'</code>、<code>a(</code>、<code>a)</code>、<code>a&lt;</code>、<code>a&gt;</code>、<code>aB</code>、<code>aW</code>、<code>a[</code>、<code>a]</code>、<code>a`</code>、<code>ab</code></p>
<p><code>ap</code>、<code>as</code>、<code>at</code>、<code>aw</code>、<code>a{</code>、<code>a}</code>、<code>i"</code>、<code>i'</code>、<code>i(</code>、<code>i)</code>、<code>i&lt;</code>、<code>i&gt;</code></p>
<p><code>iB</code>、<code>iW</code>、<code>i[</code>、<code>i]</code>、<code>i`</code>、<code>ib</code>、<code>ip</code>、<code>is</code>、<code>it</code>、<code>iw</code>、<code>i{</code>、<code>i}</code></p>

</details>

<details>
<summary>窗口命令（:help CTRL-W）</summary>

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

<p><code>[ CTRL-D</code>、<code>[ CTRL-I</code>、<code>[#</code>、<code>['</code>、<code>[(</code>、<code>[*</code>、<code>[`</code>、<code>[/</code>、<code>[D</code>、<code>[I</code>、<code>[P</code>、<code>[[</code></p>
<p><code>[]</code>、<code>[c</code>、<code>[d</code>、<code>[f</code>、<code>[i</code>、<code>[m</code>、<code>[p</code>、<code>[s</code>、<code>[z</code>、<code>[{</code>、<code>[&lt;MiddleMouse&gt;</code>、<code>] CTRL-D</code></p>
<p><code>] CTRL-I</code>、<code>]#</code>、<code>]'</code>、<code>])</code>、<code>]*</code>、<code>]`</code>、<code>]/</code>、<code>]D</code>、<code>]I</code>、<code>]P</code>、<code>][</code>、<code>]]</code></p>
<p><code>]c</code>、<code>]d</code>、<code>]f</code>、<code>]i</code>、<code>]m</code>、<code>]p</code>、<code>]s</code>、<code>]z</code>、<code>]}</code>、<code>]&lt;MiddleMouse&gt;</code></p>

</details>

<details>
<summary>g 开头的命令（:help g）</summary>

<p><code>g CTRL-G</code>、<code>g CTRL-H</code>、<code>g CTRL-]</code>、<code>g#</code>、<code>g$</code>、<code>g&amp;</code>、<code>g'{mark}</code>、<code>g`{mark}</code>、<code>g*</code>、<code>g+</code>、<code>g,</code>、<code>g-</code></p>
<p><code>g0</code>、<code>g8</code>、<code>g;</code>、<code>g&lt;</code>、<code>g?</code>、<code>g??</code>、<code>g?g?</code>、<code>gD</code>、<code>gE</code>、<code>gH</code>、<code>gI</code>、<code>gJ</code></p>
<p><code>gN</code>、<code>["x]gP</code>、<code>gQ</code>、<code>gR</code>、<code>gT</code>、<code>gU{motion}</code>、<code>gV</code>、<code>g]</code>、<code>g^</code>、<code>g_</code>、<code>ga</code>、<code>gd</code></p>
<p><code>ge</code>、<code>gf</code>、<code>gF</code>、<code>gg</code>、<code>gh</code>、<code>gi</code>、<code>gj</code>、<code>gk</code>、<code>gm</code>、<code>gM</code>、<code>gn</code>、<code>go</code></p>
<p><code>["x]gp</code>、<code>gq{motion}</code>、<code>gr{char}</code>、<code>gs</code>、<code>gt</code>、<code>gu{motion}</code>、<code>gv</code>、<code>gw{motion}</code>、<code>gx</code>、<code>g@{motion}</code>、<code>g~{motion}</code>、<code>g&lt;Down&gt;</code></p>
<p><code>g&lt;End&gt;</code>、<code>g&lt;Home&gt;</code>、<code>g&lt;LeftMouse&gt;</code>、<code>g&lt;MiddleMouse&gt;</code>、<code>g&lt;RightMouse&gt;</code>、<code>g&lt;Tab&gt;</code>、<code>g&lt;Up&gt;</code></p>

</details>

<details>
<summary>z 开头的命令（:help z）</summary>

<p><code>z&lt;CR&gt;</code>、<code>z{height}&lt;CR&gt;</code>、<code>z+</code>、<code>z-</code>、<code>z.</code>、<code>z=</code>、<code>zA</code>、<code>zC</code>、<code>zD</code>、<code>zE</code>、<code>zF</code>、<code>zG</code></p>
<p><code>zH</code>、<code>zL</code>、<code>zM</code>、<code>zN</code>、<code>zO</code>、<code>zR</code>、<code>zW</code>、<code>zX</code>、<code>z^</code>、<code>za</code>、<code>zb</code>、<code>zc</code></p>
<p><code>zd</code>、<code>ze</code>、<code>zf{motion}</code>、<code>zg</code>、<code>zh</code>、<code>zi</code>、<code>zj</code>、<code>zk</code>、<code>zl</code>、<code>zm</code>、<code>zn</code>、<code>zo</code></p>
<p><code>zp</code>、<code>zP</code>、<code>zr</code>、<code>zs</code>、<code>zt</code>、<code>zuw</code>、<code>zug</code>、<code>zuW</code>、<code>zuG</code>、<code>zv</code>、<code>zw</code>、<code>zx</code></p>
<p><code>zy</code>、<code>zz</code>、<code>z&lt;Left&gt;</code>、<code>z&lt;Right&gt;</code></p>

</details>

<details>
<summary>操作符等待模式（:help operator-pending-index）</summary>

<p><code>v</code>、<code>V</code>、<code>CTRL-V</code></p>

</details>

<details>
<summary>可视模式（:help visual-index）</summary>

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

<p><code>CTRL-A</code>、<code>CTRL-B</code>、<code>CTRL-C</code>、<code>CTRL-D</code>、<code>CTRL-E</code>、<code>CTRL-F</code>、<code>CTRL-G</code>、<code>&lt;BS&gt;</code>、<code>{char1} &lt;BS&gt; {char2}</code>、<code>CTRL-H</code>、<code>&lt;Tab&gt;</code>、<code>&lt;S-Tab&gt;</code></p>
<p><code>'wildchar'</code>、<code>CTRL-I</code>、<code>&lt;NL&gt;</code>、<code>CTRL-J</code>、<code>CTRL-K {char1} {char2}</code>、<code>CTRL-L</code>、<code>&lt;CR&gt;</code>、<code>CTRL-M</code>、<code>CTRL-N</code>、<code>CTRL-P</code>、<code>CTRL-Q</code>、<code>CTRL-R {regname}</code></p>
<p><code>CTRL-R CTRL-R {regname}</code>、<code>CTRL-R CTRL-O {regname}</code>、<code>CTRL-T</code>、<code>CTRL-U</code>、<code>CTRL-V</code>、<code>CTRL-W</code>、<code>CTRL-Y</code>、<code>&lt;Esc&gt;</code>、<code>CTRL-[</code>、<code>CTRL-\ CTRL-N</code>、<code>CTRL-\ CTRL-G</code>、<code>CTRL-\ e {expr}</code></p>
<p><code>CTRL-]</code>、<code>CTRL-^</code>、<code>&lt;Del&gt;</code>、<code>&lt;Left&gt;</code>、<code>&lt;S-Left&gt;</code>、<code>&lt;C-Left&gt;</code>、<code>&lt;Right&gt;</code>、<code>&lt;S-Right&gt;</code>、<code>&lt;C-Right&gt;</code>、<code>&lt;Up&gt;</code>、<code>&lt;S-Up&gt;</code>、<code>&lt;Down&gt;</code></p>
<p><code>&lt;S-Down&gt;</code>、<code>&lt;Home&gt;</code>、<code>&lt;End&gt;</code>、<code>&lt;PageDown&gt;</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;Insert&gt;</code>、<code>&lt;LeftMouse&gt;</code></p>

</details>

<details>
<summary>命令行补全菜单（:help wildmenu）</summary>

<p><code>&lt;Up&gt;</code>、<code>&lt;Down&gt;</code>、<code>&lt;Left&gt;</code>、<code>&lt;Right&gt;</code>、<code>&lt;CR&gt;</code>、<code>CTRL-E</code>、<code>CTRL-Y</code>、<code>&lt;PageUp&gt;</code>、<code>&lt;PageDown&gt;</code></p>

</details>

<details>
<summary>终端输入模式（:help terminal-mode-index）</summary>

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
