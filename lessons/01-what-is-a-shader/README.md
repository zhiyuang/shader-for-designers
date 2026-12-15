# 什么是 Shader？

给设计师的 Shader 课程 · 第 01 课

[打开完整课件](../../slides/01-what-is-a-shader/index.html)

## 给设计师的 shader 课程

[给设计师的 shader 课程](../../slides/01-what-is-a-shader/index.html#slide-course-title)

Hello，大家好，这是我新开的一个系列，叫《给设计师的 Shader 课程》。**为什么会想到开这么一个系列课程呢？**是因为最近我发现，有越来越多的设计软件，像 Figma、Framer 这种网站构建的应用，都引入了 Shader 相关的一些功能。

这几年 AI 也比较火。用 vibe coding 可以做出非常炫酷的效果，这些效果背后也有很多 Shader 相关的知识。所以我选择在这个时间节点给设计师们提供这样一个课程。也是希望大家在接下来使用软件或者创作的过程中，可以了解一些背后的原理，能够做出来更好的效果。

## 从画面到 GPU 流水线

[从画面到 GPU 流水线](../../slides/01-what-is-a-shader/index.html#video-gpu-pipeline)

首先我们来看一下什么是 Shader。Shader 的中文名叫着色器。我们日常在屏幕上看到的内容，在机器上，从应用代码走到 GPU，最终绘制到我们的屏幕上。

在 GPU 中，它又有完整的一个渲染管线。从顶点数据，走到顶点着色器，再走光栅化的过程，然后走到片元着色器，最终绘制到屏幕。这里可以看到，在这个渲染管线中有两个比较重要的着色器，分别是**顶点着色器和片元着色器**。它们的英文分别是 vertex shader 和 fragment shader。这也是我们接下来在 Shader 编程中会重点遇到的两个 Shader。

这里我们可以先不去过多地考虑它的一些细节。我们可以简单理解，就是 **GPU 管线把数学表达的图形，最终变成了屏幕上的像素**。

## 软件应用

[软件应用](../../slides/01-what-is-a-shader/index.html#video-software)

这些东西一直都存在在我们日常使用的设计软件中。比如 Figma，里面有很多 effects，在处理一些图片的时候都可以用到。Photoshop 中也有类似的效果。像 TouchDesigner 这种交互式的设计软件，背后也大量使用 Shader。

另外，Shader 一个大量使用的场景是 3D。像 Unity 这一类的软件，很多 3D 物体表面的材质基本上都是用 Shader 制作的。3D 中还有很多虚拟的场景，背后也是用 Shader 去完成的。

## 使用场景

[使用场景](../../slides/01-what-is-a-shader/index.html#video-use-cases)

**那 Shader 一般能做出什么样的效果？**比较常见的一种是墙纸，尤其是动态墙纸。另外一种是在网站首页，很多网站的首页会加上非常炫酷的特效。还有页面中的交互，现在很多网站会提供交互式的 2D、3D 效果。另外就是数字艺术，用 Shader 生成非常好看、非常具有艺术感的一些图像。

## 为什么需要这么一门课程

[为什么需要这么一门课程](../../slides/01-what-is-a-shader/index.html#slide-course-rationale)

**我们为什么会在这个时间节点推出这样一门课程？为什么大家可以在这个时间节点更多地去学习相关的知识？**

我发现过去半年，越来越多的应用在引入自定义 Shader 的概念。刚才可以看到，Figma 里面会有一些特效，但是这些特效可以调整的方式和效果是比较固定的。现在有了 AI 大模型和 vibe coding 的能力，设计师自己去做一些自定义的 Shader 效果，越来越容易。

为了让设计师和工程师在接下来这一波软件的更新中，能更好地使用这种 Shader 的功能，我觉得介绍一些 Shader 的背景知识，也是非常有帮助的。

## 四个 Shader 实操

[四个 Shader 实操](../../slides/01-what-is-a-shader/index.html#video-custom-shaders)

接下来我们就看一下几个应用，它们推出的一些 Shader 相关的功能。首先是 Figma。可以看到，在 Figma 上现在有 custom shader 的功能。你可以通过 Agent，或者自己写 Shader 的代码，然后把它应用到设计中。

像 Framer，它是做网站交互设计的，也引入了自定义 Shader 的功能。另外是 Rive，它是做动效的，很早就引入了 Shader。还有一个叫 Paper，不知道大家有没有听过。它是比较新的，面向设计的工具，一上来就支持了自定义 Shader 的功能。

从这些现象可以看出来，越来越多的设计工具在引入自定义 Shader，这也**解锁了更多设计风格的可能**。

## 讲师介绍

[讲师介绍](../../slides/01-what-is-a-shader/index.html#slide-presenter)

我简单介绍一下我自己。我有多年大厂研发的经历，主要的技术栈偏前端和后端。我自己也一直在技术和设计之间，找一些平衡和衔接。

## 这门课会讲什么？

[这门课会讲什么？](../../slides/01-what-is-a-shader/index.html#slide-course-overview)

这门课我们主要从着色器开始。我们会用着色器编程，结合 vibe coding，做一些比较炫酷的效果，同时讲解背后的原理。也是为了让没有编程经验的设计师，能够在 vibe coding 的过程中有更多的启发，起到一个入门的作用。

我们会从顶点着色器和片元着色器开始，去尝试做一些好看的效果。同时会带来一些交互，比如鼠标和键盘，还有一些动效。

## 跟着鼠标走的涟漪

[跟着鼠标走的涟漪](../../slides/01-what-is-a-shader/index.html#slide-ripple-demo)

这里我们看到一个水波，在页面中跟随鼠标移动，这个就是用 Shader 去做的。

## 这门课适合谁？

[这门课适合谁？](../../slides/01-what-is-a-shader/index.html#slide-course-audience)

这门课主要适合的人群有两类。第一类是设计师。刚才提到，现在更多的设计软件有自定义 Shader 的功能，这可以帮助设计师做出更好的效果。

另外是前端开发者，或者叫创意开发者。通过这个课程，可以把 Shader 做出来的效果嵌入到自己的页面或者代码中，制作出更好的网站或者作品集。

最后，如果大家对这个课程有什么想了解的内容，或者期待听到的内容，可以留言。我在接下来的课程中也会相应做些准备。
