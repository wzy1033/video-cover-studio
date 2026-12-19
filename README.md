# Video Cover Studio · 系列视频封面设计

从一个标题、一份字幕或一张旧封面出发，为同一选题设计 B 站横版和抖音竖版。保留栏目辨识度，让每期的构图和字体跟着内容走。

| B 站 · 16:9 | 抖音 · 3:4 |
| --- | --- |
| <img src="assets/type-landscape.webp" width="640" alt="人工智能行业分析横版"> | <img src="assets/type-portrait.webp" width="270" alt="人工智能行业分析竖版"> |

横版把“新高？”放大到两行高，竖版把“需求”移到引导词下方。两张图保留同样的黄色字形和切角。更多例子见[字体与构图分析](references/typography.md)。

## 使用

下载或克隆仓库，保留整个目录。将包含 [SKILL.md](SKILL.md) 的文件夹放入支持 Agent Skills 的客户端技能目录，或让能读文件的助手直接读取它。生成成品需要图像生成或编辑能力。可直接尝试以下指令。

> 用 video-cover-studio 为《一滴水，如何穿过一座城？》设计 B 站和抖音封面。横版附一张 4:3 居中裁切预览，竖版重新构图。

> 从这份 SRT 提炼视觉重点，先给三个构图方向。选定后用 2 号胶片框出图。

> 保留旧图的主体和文字，只换成 3 号框。没有期号，不添加编号。

## 边框和尺寸

默认使用 **3 号米白杂志框**。指定沿用上一张时保留原款。下图展示三款原始宽屏母版，B 站适配版会把必要信息向中间移动。

| 1 · 金黄底栏 | 2 · 橙黑胶片 | 3 · 米白杂志 |
| --- | --- | --- |
| ![金黄](assets/1-gold.webp) | ![胶片](assets/2-film.webp) | ![米白](assets/3-ivory.webp) |

- 横版默认 1920 × 1080。模拟 4:3 居中裁切时左右各去掉 240 像素，建议把必要文字放进原图中央 70%。
- 竖版默认 1080 × 1440。单独安排断行和主体位置，避开左下角互动信息。

## 本地辅助工具

在仓库根目录运行。字幕脚本只需 Python 3，支持 SRT、VTT、ASS、SSA 和 TXT。图片脚本使用 Node.js 和 sharp，渲染中文边框需安装中文字体，例如思源黑体或 Noto Sans CJK SC。输出路径请使用新文件名。

```sh
npm install
python3 scripts/transcript.py episode.srt
node scripts/frame.cjs --bili 3 frame.png 中国全行业分析 人工智能行业分析
node scripts/frame.cjs --portrait 3 portrait.png 中国全行业分析 人工智能行业分析
node scripts/preview.cjs cover.png crop.png
```

frame.cjs 输出灰底边框参考图。preview.cjs 从已有 16:9 成品生成居中裁切预览，文字和主体是否完整仍需目视检查。
