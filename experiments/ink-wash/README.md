# 我用代码画了一幅水墨画，然后把它放进了五款设计软件

大家好，我是盖文。这次我想做个实验，**能不能把同一段 Shader 代码放进五款设计软件里，让它融入设计师日常的工作流？**

主要是基于两点考虑。

1. 想探索一下 Shader 融入设计师们日常的工作流的方式，而不是为了 Shader 单独设立一个工作流。这也是最近很多设计工具的一个方向，比如 Figma、Paper Design 都在支持 Shader。
2. 想初步验证一下，Shader 能不能像 SVG 一样，作为一个单独的设计资源，在各个设计工具里都保留可以调节的参数。

这次我在课程的 [Playground](../../lessons/playground/index.html?experiment=ink-wash) 里用 Vibe Coding 画了一幅水墨画，叫《烟江孤舟》。下面这幅画就是用 WebGL 2 实时运行的 GLSL Shader。

![《烟江孤舟》](original.webp)

我们把《烟江孤舟》分别放进了下面这五款设计软件里，先来看一下各自的移植方式。

| 平台       | [Figma](#figma) | [After Effects](#ae) | [Framer](#framer)     | [Rive](#rive)             | [Blender](#blender) |
| ---------- | --------------- | -------------------- | --------------------- | ------------------------- | ------------------- |
| 用到的工具 | Figma MCP       | DynamicFX、JSX       | Framer 集成工具       | Rive CLI、Luau            | Blender Python API  |
| 移植方法   | WGSL 动态填充   | 插件运行 GLSL 450    | 用 GLSL 写原生 Shader | 在 GPU Canvas 上运行 WGSL | 用脚本生成原生节点  |
| 接入位置   | 图层填充        | 图层效果             | 网页画布              | 画板                      | 材质节点组          |

## Figma

在 Figma 里，我们先把《烟江孤舟》的 GLSL 代码改写成 WGSL，用 TypeScript 把每一帧的时间和可调参数传给 Shader，再通过 **Figma MCP** 把它作为动态填充（Shader Fill）上传到自己的账号。

回到 Figma，选中一个矩形，在填充里找到「烟江孤舟 · Ink Wash」，就能看到这幅画动起来。这里有七个滑块，可以调墨的浓度、动画速度、雾飘动的速度，还有太阳和小舟各自的横纵坐标。

## After Effects

在 AE 里，我们先安装了 [**DynamicFX**](https://github.com/JUNKDOGE-JOE/dynamicfx) 插件，把画水墨画的代码改写成插件能运行的 GLSL 450。

接下来运行一段 [JSX 脚本](https://github.com/zhiyuang/shader-publish/blob/main/examples/ink-wash/ae/Test-InkWash.jsx)，新建合成和纯色图层，给图层加上 DynamicFX，再把 Shader 代码写进插件的 Source 表达式里。

这样就能用 AE 的时间轴控制动画，还可以直接给墨的浓度打关键帧。

## Framer

我们通过 Framer 集成工具新建了一个叫 Shader Studio 的项目。Framer 自带的 Paint 需要一张图片作为输入，而《烟江孤舟》整幅画都是代码生成的。

所以我们用了 Framer 原生的 `defineShader`，把在 AE 里验证过的绘制逻辑写成 Framer 的 Shader，放到首页。选中画面，就能在右侧面板调整参数。

## Rive

在 Rive 里，我们先安装了 **Rive CLI**，在本地建了一个 1080 × 1080 的 Rive 工程。

画山水的代码改写成了 WGSL，放在 `river.wgsl` 里。再用一段 Luau 脚本，在画板上创建 GPU Canvas，每一帧把时间和参数传给 Shader，画完再把结果显示到画板上。

如果想把工程推送到自己的账号，在 Rive Editor 里打开，还需要先在浏览器里完成登录授权。

## Blender

Blender 支持通过 OSL 编写自定义 Shader，但是目前在 Cycles 里，OSL 的 GPU 加速只支持 NVIDIA 的 OptiX，所以在我的 Mac 上只能使用 CPU 渲染。

为了能够使用 Mac 的 GPU 进行渲染，我们选择了另外一种方式，通过 Python 将 Shader 里的计算逻辑转换成 Blender 原生的材质节点。

## 结论

这次试完 5 款设计软件，我有三点发现。

1. **After Effects 这套方案的不确定性最高。** 这次我们靠第三方插件 DynamicFX 才把 Shader 跑起来。把工程发给别人，对方也得装这个插件。以后 AE 升级了，插件能不能继续用，还得看后续的维护。我觉得可能要等 Adobe 官方提供类似的插件，这套工作流才会更稳定。
2. **Blender 的效果和原画差距最大。** 为了用上 Mac 的 GPU，我们把原来用代码写的计算，换成了 Blender 的材质节点图（Shader Graph）。有些计算很难用现成的节点一一对应。我想这次没能完全复刻《烟江孤舟》，和中间多了这层转换有关系。
3. **Figma、Framer 和 Rive 这类 Web 应用有天然的优势。** 《烟江孤舟》最初就是在浏览器里用 GLSL 画的。到了 Framer，我们还能接着用 GLSL。在 Figma 和 Rive 里，虽然要改写成 WGSL，但山怎么画、雾怎么动，还是能用 Shader 代码直接表达。

## shader-publish

我把这次用到的移植方法和脚本整理成了一个 AI Skill，叫 [shader-publish](https://github.com/zhiyuang/shader-publish)。下次只要把 Shader 交给 AI，告诉它要用在哪款软件里、哪些参数想留着自己调，就可以让它帮忙完成移植。

![shader-publish 支持 Figma、Framer、Rive、Blender 和 After Effects](shader-publish.jpg)

### 安装

如果你用的是 Codex 或 Claude Code，在项目目录里打开终端，运行下面这条命令，按提示选择你用的编程助手。

```sh
npx skills add zhiyuang/shader-publish --skill shader-publish
```

### 用《烟江孤舟》试一下

我把《烟江孤舟》的源代码也放进了 Skill 里，不用另外下载。装好 Skill，在编程助手里连接并授权 Figma MCP 以后，就可以试试下面这段提示词。

```text
使用 shader-publish，将《烟江孤舟》移植到 Figma，
保留水墨浓度、动画速度、太阳和小舟位置的调节能力，
并通过 Figma MCP 直接上传到我的 Figma 账号。
```

换成你自己的作品时，把提示词里的《烟江孤舟》换成你的 Shader 文件路径，再写清楚要用在哪款软件里、想调哪些参数就可以了。
