<img src="assets/brand/course-mark.png" width="64" height="64" alt="Shader for Designers course logo">

# Shader for Designers

[English](#shader-for-designers) · [简体中文](#中文说明)

A bilingual course by Gavin (盖文) for designers learning GLSL. Across six lessons, you go from coloring a pixel to animating a wave of dots. Each article pairs an original slide with the explanation for that slide. You can click through its reveals, open the full deck, or edit the shader in the playground.

[Start the course in English](https://shaders.work/en/) · [中文课程首页](https://shaders.work/) · [Open the playground](https://shaders.work/en/playground/)

## Lessons

The article links open the published course. The source and deck links point to the files in this repository.

| Lesson | Articles | Markdown source | Full slide decks |
| --- | --- | --- | --- |
| 01 · What Is a Shader? | [中文](https://shaders.work/lessons/01/) · [EN](https://shaders.work/en/lessons/01/) | [中文](lessons/01-what-is-a-shader/README.md) · [EN](lessons/01-what-is-a-shader/en/README.md) | [中文](slides/01-what-is-a-shader/index.html) · [EN](slides/01-what-is-a-shader/en/index.html) |
| 02 · Coordinates and Color | [中文](https://shaders.work/lessons/02/) · [EN](https://shaders.work/en/lessons/02/) | [中文](lessons/02-coordinates-and-color/README.md) · [EN](lessons/02-coordinates-and-color/en/README.md) | [中文](slides/02-coordinates-and-color/dist/index.html) · [EN](slides/02-coordinates-and-color/en/index.html) |
| 03 · Drawing a Circle | [中文](https://shaders.work/lessons/03/) · [EN](https://shaders.work/en/lessons/03/) | [中文](lessons/03-draw-a-circle/README.md) · [EN](lessons/03-draw-a-circle/en/README.md) | [中文](slides/03-draw-a-circle/index.html) · [EN](slides/03-draw-a-circle/en/index.html) |
| 04 · Radial Gradients and Feathering | [中文](https://shaders.work/lessons/04/) · [EN](https://shaders.work/en/lessons/04/) | [中文](lessons/04-radial-gradients-and-feathering/README.md) · [EN](lessons/04-radial-gradients-and-feathering/en/README.md) | [中文](slides/04-radial-gradients-and-feathering/dist/index.html) · [EN](slides/04-radial-gradients-and-feathering/en/index.html) |
| 05 · Animation and Interaction | [中文](https://shaders.work/lessons/05/) · [EN](https://shaders.work/en/lessons/05/) | [中文](lessons/05-animation-and-interaction/README.md) · [EN](lessons/05-animation-and-interaction/en/README.md) | [中文](slides/05-animation-and-interaction/index.html) · [EN](slides/05-animation-and-interaction/en/index.html) |
| 06 · Dot Patterns | [中文](https://shaders.work/lessons/06/) · [EN](https://shaders.work/en/lessons/06/) | [中文](lessons/06-dot-patterns/README.md) · [EN](lessons/06-dot-patterns/en/README.md) | [中文](slides/06-dot-patterns/index.html) · [EN](slides/06-dot-patterns/en/index.html) |
| 07 · Grainy Gradient | [中文](https://shaders.work/lessons/07/) · [EN](https://shaders.work/en/lessons/07/) | [中文](lessons/07-grainy-gradient/README.md) · [EN](lessons/07-grainy-gradient/en/README.md) | [中文](slides/07-grainy-gradient/index.html) · [EN](slides/07-grainy-gradient/en/index.html) |
| 08 · Flowing Gradient | [中文](https://shaders.work/lessons/08/) · [EN](https://shaders.work/en/lessons/08/) | [中文](lessons/08-flowing-gradient/README.md) · [EN](lessons/08-flowing-gradient/en/README.md) | [中文](slides/08-flowing-gradient/dist/index.html) · [EN](slides/08-flowing-gradient/en/dist/index.html) |
| 09 · Converting an Image to Grayscale | [中文](https://shaders.work/lessons/09/) · [EN](https://shaders.work/en/lessons/09/) | [中文](lessons/09-image-grayscale/README.md) · [EN](lessons/09-image-grayscale/en/README.md) | [中文](slides/09-image-grayscale/dist/index.html) · [EN](slides/09-image-grayscale/en/dist/index.html) |

## Try a shader

Open the playground from a lesson to load its example. Edit the GLSL in the code panel and select **Run shader** to see the result. The example menu also includes standalone experiments with mesh gradients, moiré patterns, and paper creases. The preview uses WebGL 2.

[English playground](https://shaders.work/en/playground/) · [中文动手试一试](https://shaders.work/playground/)

## Run locally

Use Node.js 22.16 or later and Python 3. From the repository root, install dependencies, build the site, and start the local server.

```sh
npm ci
npm run build
python3 -m http.server 8000
```

Open [the Chinese homepage](http://localhost:8000/) or [the English homepage](http://localhost:8000/en/). No API keys are needed. Lesson 1 streams its four video clips from Cloudflare R2 at `media.shaders.work`, so playback needs an internet connection. Posters and English captions are served with the site.

The site uses Plus Jakarta Sans, Xiaomi [MiSans VF](https://hyperos.mi.com/font/zh/) and JetBrains Mono. The page build bundles the fonts and their licenses in `assets/styles/fonts/`. MiSans loads by Unicode range.

## Edit the course

- **Lesson articles** live in `lessons/NN-slug/` and **slide decks** in `slides/NN-slug/`. Each has an `en/` directory for English. Edit the relevant `README.md`, then run `npm run lessons` from the repository root with Node.js 22.16 or later. Pass lesson numbers to rebuild only those lessons in both languages, e.g. `npm run lessons -- 01 03`. Rebuild all lessons after adding or renaming one to refresh navigation. Run `npm ci` before `npm run typecheck`. See the [authoring guide](AGENTS.md) for slide order, narration, and deck builds.
- **Playground examples** live in [presets.js](lessons/playground/presets.js). Each preset keeps its GLSL and bilingual labels together.
- **Homepages** share [one template](src/home/template.html). Edit [Chinese copy](src/home/zh.json) or [English copy](src/home/en.json), then run `npm run pages` to generate both homepages.
- **The homepage book** has [Chinese](experiments/book-motion/README.md) and [English](experiments/book-motion/en/README.md) drafts. Run `npm run pages` to rebuild the article and its interactive examples.
- **A River in Mist** has [Chinese](experiments/ink-wash/README.md) and [English](experiments/ink-wash/en/README.md) articles. After editing either Markdown file, run `python3 experiments/ink-wash/build.py` and commit both updated articles.
- **Browser scripts and shared styles** live in [src](src/), including the [Three.js book](src/home/book.ts) and [shared CSS](src/styles/). After editing TypeScript, CSS, or book SVGs, run `npm run pages`. It writes scripts and the Three.js license to `assets/scripts/` and minified CSS to `assets/styles/`. Git ignores both directories. The full build includes this step.
- **Deployment** runs `npm run build` on Vercel and serves `site-dist/`. Public paths include `/lessons/06/`, `/lessons/06/slides/`, `/experiments/01/` and `/playground/`. English pages add the `/en/` prefix. The root `index.html` is the Chinese entry point and `en/index.html` is the English entry point.

---

## 中文说明

《给设计师的 Shader 课程》是盖文（Gavin）为设计师制作的一套中英双语 GLSL 入门课。六节课从给一个像素上色讲起，逐步做出会动的波浪点阵。每篇文章都按原课件的顺序编排，每张幻灯片下方就是对应的讲解。你可以点击幻灯片逐步查看演示，打开完整课件，也可以进入「动手试一试」修改代码。

[开始学习](https://shaders.work/) · [英文课程首页](https://shaders.work/en/) · [动手试一试](https://shaders.work/playground/)

### 课程目录

点击「在线文章」即可阅读课程。「Markdown 源文件」和「完整课件」指向本仓库中对应的文件。

| 课程 | 在线文章 | Markdown 源文件 | 完整课件 |
| --- | --- | --- | --- |
| 01 · 什么是 Shader？ | [中文](https://shaders.work/lessons/01/) · [EN](https://shaders.work/en/lessons/01/) | [中文](lessons/01-what-is-a-shader/README.md) · [EN](lessons/01-what-is-a-shader/en/README.md) | [中文](slides/01-what-is-a-shader/index.html) · [EN](slides/01-what-is-a-shader/en/index.html) |
| 02 · 坐标和颜色 | [中文](https://shaders.work/lessons/02/) · [EN](https://shaders.work/en/lessons/02/) | [中文](lessons/02-coordinates-and-color/README.md) · [EN](lessons/02-coordinates-and-color/en/README.md) | [中文](slides/02-coordinates-and-color/dist/index.html) · [EN](slides/02-coordinates-and-color/en/index.html) |
| 03 · Shader 画圆 | [中文](https://shaders.work/lessons/03/) · [EN](https://shaders.work/en/lessons/03/) | [中文](lessons/03-draw-a-circle/README.md) · [EN](lessons/03-draw-a-circle/en/README.md) | [中文](slides/03-draw-a-circle/index.html) · [EN](slides/03-draw-a-circle/en/index.html) |
| 04 · 径向渐变与羽化 | [中文](https://shaders.work/lessons/04/) · [EN](https://shaders.work/en/lessons/04/) | [中文](lessons/04-radial-gradients-and-feathering/README.md) · [EN](lessons/04-radial-gradients-and-feathering/en/README.md) | [中文](slides/04-radial-gradients-and-feathering/dist/index.html) · [EN](slides/04-radial-gradients-and-feathering/en/index.html) |
| 05 · 动效和交互 | [中文](https://shaders.work/lessons/05/) · [EN](https://shaders.work/en/lessons/05/) | [中文](lessons/05-animation-and-interaction/README.md) · [EN](lessons/05-animation-and-interaction/en/README.md) | [中文](slides/05-animation-and-interaction/index.html) · [EN](slides/05-animation-and-interaction/en/index.html) |
| 06 · 波浪点阵 | [中文](https://shaders.work/lessons/06/) · [EN](https://shaders.work/en/lessons/06/) | [中文](lessons/06-dot-patterns/README.md) · [EN](lessons/06-dot-patterns/en/README.md) | [中文](slides/06-dot-patterns/index.html) · [EN](slides/06-dot-patterns/en/index.html) |
| 07 · 噪点渐变 | [中文](https://shaders.work/lessons/07/) · [EN](https://shaders.work/en/lessons/07/) | [中文](lessons/07-grainy-gradient/README.md) · [EN](lessons/07-grainy-gradient/en/README.md) | [中文](slides/07-grainy-gradient/index.html) · [EN](slides/07-grainy-gradient/en/index.html) |
| 08 · 流动渐变 | [中文](https://shaders.work/lessons/08/) · [EN](https://shaders.work/en/lessons/08/) | [中文](lessons/08-flowing-gradient/README.md) · [EN](lessons/08-flowing-gradient/en/README.md) | [中文](slides/08-flowing-gradient/dist/index.html) · [EN](slides/08-flowing-gradient/en/dist/index.html) |
| 09 · 图片灰度化 | [中文](https://shaders.work/lessons/09/) · [EN](https://shaders.work/en/lessons/09/) | [中文](lessons/09-image-grayscale/README.md) · [EN](lessons/09-image-grayscale/en/README.md) | [中文](slides/09-image-grayscale/dist/index.html) · [EN](slides/09-image-grayscale/en/dist/index.html) |

### 动手试一试

从课程顶部进入「动手试一试」，就会载入本课的示例。在代码面板中修改 GLSL，点击 **运行 Shader** 即可查看效果。示例菜单里还有网格渐变、摩尔纹和纸张褶皱等独立实验。实时预览使用 WebGL 2。

[中文版 Playground](https://shaders.work/playground/) · [英文版 Playground](https://shaders.work/en/playground/)

### 本地预览

使用 Node.js 22.16 或更高版本和 Python 3，在仓库根目录安装依赖、构建网站并启动本地服务器。无需配置 API 密钥。

```sh
npm ci
npm run build
python3 -m http.server 8000
```

打开[中文首页](http://localhost:8000/)或[英文首页](http://localhost:8000/en/)开始浏览。第 1 课的四段视频托管在 Cloudflare R2，通过 `media.shaders.work` 播放，需要联网。视频封面和英文字幕随网站一起提供。

### 修改课程与部署

- **课程文章**放在 `lessons/NN-slug/` 下，**课件**放在 `slides/NN-slug/` 下。英文版分别位于各自的 `en/` 子目录。修改相应语言的 `README.md` 后，使用 Node.js 22.16 或更高版本在仓库根目录运行 `npm run lessons`。运行 `npm run lessons -- 01 03` 可单独生成第 1、3 课的中英文页面。新增课程或修改标题后，请重新生成所有课程以更新导航。运行 `npm run typecheck` 前先执行 `npm ci`。幻灯片顺序、讲解文字和课件构建约定见[编写指南](AGENTS.md)。
- **Playground 示例**集中在 [presets.js](lessons/playground/presets.js)，每个示例的 GLSL 代码和中英文标签放在一起。
- **课程首页**共用[同一份模板](src/home/template.html)。修改[中文文案](src/home/zh.json)或[英文文案](src/home/en.json)后，运行 `npm run pages` 生成两个首页。
- **《如何 Vibe Coding 网站里的动效》**有[中文](experiments/book-motion/README.md)和[英文](experiments/book-motion/en/README.md)两版草稿。运行 `npm run pages` 更新文章和互动示例。
- **《烟江孤舟》**有[中文](experiments/ink-wash/README.md)和[英文](experiments/ink-wash/en/README.md)两版文章。编辑 Markdown 后，运行 `python3 experiments/ink-wash/build.py` 并提交更新后的文章。
- **浏览器脚本和共享样式**放在 [src](src/)，包括 [Three.js 翻书动画](src/home/book.ts) 和[共享 CSS](src/styles/)。修改 TypeScript、CSS 或书页 SVG 后，运行 `npm run pages`。脚本和 Three.js 许可证会写入 `assets/scripts/`，压缩后的 CSS 会写入 `assets/styles/`。Git 会忽略这两个目录。完整构建也会执行这一步。
- **网站部署**使用 Vercel，运行 `npm run build` 生成静态目录 `site-dist/`。课程、课件、实验和编辑器的公开路径分别为 `/lessons/06/`、`/lessons/06/slides/`、`/experiments/01/` 和 `/playground/`，英文页面统一加上 `/en/` 前缀。中文入口是 `index.html`，英文入口是 `en/index.html`。
