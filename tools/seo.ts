export const origin = 'https://shaders.work';

const course = { zh: '给设计师的 Shader 课程', en: 'Shader for Designers' };
type Metadata = { title: string; description: string };
type Page = { zh: Metadata; en?: Metadata };

const pages: Record<string, Page> = {
  '/experiments/02/': {
    zh: {
      title: '如何 Vibe Coding 网站里的动效',
      description: '从一页会弯的软纸到整本硬页书，盖文用 Three.js 拆解翻页动效，再用同一套课程封面试做互动书架、弧形轮播和堆叠卡片。',
    },
    en: {
      title: 'How to Vibe Code Website Animations',
      description: 'Gavin builds a board book in Three.js and tries three more ways to animate the same six covers. Scrub the page turn and download the interactive examples.',
    },
  },
  '/experiments/03/': {
    zh: { title: 'HTML：从网页到设计文件', description: '从排版、动效到交互，设计师可以借助 AI 将初步想法做成 HTML 原型。本文讨论这种设计文件的表达能力和交付局限。' },
    en: { title: 'HTML: From Web Pages to Design Files', description: 'How designers can use AI and HTML to test layouts, motion and interactions in a browser, and where the format falls short for final delivery.' },
  },
  '/experiments/01/': {
    en: {
      title: 'I painted an ink landscape with code and brought it into five design apps',
      description: 'See how Gavin brought a live WebGL ink wash painting into Figma, After Effects, Framer, Rive, and Blender, and which controls stayed editable in each app.',
    },
    zh: {
      title: '我用代码画了一幅水墨画，然后把它放进了五款设计软件',
      description: '盖文把 WebGL 水墨画《烟江孤舟》移植到 Figma、After Effects、Framer、Rive 和 Blender，分享通过 Figma MCP 上传动态填充等五种接入方式。',
    },
  },
  '/': {
    zh: {
      title: '给设计师的 Shader 课程 · GLSL 入门互动教程',
      description: '跟着盖文学 Shader，从像素坐标开始，用 GLSL 画圆、制作渐变，再让图形跟随鼠标移动。每课都有互动课件和可以在线修改、运行的示例。',
    },
    en: {
      title: 'Shader for Designers – GLSL Tutorials for Beginners',
      description: 'Learn GLSL from scratch with Gavin. Explore interactive shader tutorials, edit code in your browser, and turn pixels into gradients, shapes, and animations.',
    },
  },
  '/lessons/01/': {
    zh: {
      title: '什么是 Shader？着色器的工作原理',
      description: '从顶点到像素，看看 GPU 如何用着色器画出图像。了解设计软件中常见的 Shader 效果，再试试跟随鼠标的水波纹。',
    },
    en: {
      title: 'What Is a Shader and How Does It Work?',
      description: 'See how shaders work on the GPU as a shape goes from vertices to pixels. Explore shaders in design tools and try a ripple that follows your pointer.',
    },
  },
  '/lessons/02/': {
    zh: {
      title: 'GLSL 坐标系与颜色渐变',
      description: '用 GLSL 制作第一个颜色渐变。把像素坐标归一化到 0 到 1 之间，再将横纵坐标映射到不同的颜色通道，观察渐变如何变化。',
    },
    en: {
      title: 'GLSL Coordinates and Color Gradients',
      description: 'Create a color gradient in a GLSL fragment shader. Normalize pixel coordinates to a range from 0 to 1, then map the x and y values to color channels.',
    },
  },
  '/lessons/03/': {
    zh: {
      title: '如何用 GLSL 画圆',
      description: '用 GLSL 的 length() 计算像素到圆心的距离，用 step() 判断像素在圆内还是圆外，再用 mix() 给圆和背景上色。',
    },
    en: {
      title: 'How to Draw a Circle in GLSL',
      description: 'Draw a circle in GLSL. Use length() to measure distance from the center, step() to find the edge, and mix() to color the circle and background.',
    },
  },
  '/lessons/04/': {
    zh: {
      title: 'GLSL 径向渐变与边缘羽化',
      description: '用 GLSL 给圆加上径向渐变。用 clamp() 控制渐变范围，用 smoothstep() 羽化边缘，再把两种效果组合起来。',
    },
    en: {
      title: 'Radial Gradients and Soft Edges in GLSL',
      description: 'Draw a radial gradient in GLSL with clamp(), then use smoothstep() to feather the edge of a circle. See how the two effects work together.',
    },
  },
  '/lessons/05/': {
    zh: {
      title: 'GLSL 动画与鼠标交互',
      description: '用 uniform 把时间和鼠标位置传给着色器，让圆跟随鼠标移动。观察 sin() 和 cos() 的周期变化，再让圆有节奏地缩放。',
    },
    en: {
      title: 'GLSL Animation and Mouse Interaction',
      description: 'Animate a circle in GLSL with time and mouse uniforms. Explore how sin() and cos() repeat, then make the circle pulse and follow your cursor.',
    },
  },
  '/lessons/06/': {
    zh: {
      title: '用 GLSL 绘制波浪点阵',
      description: '用 fract() 重复绘制圆形，用 floor() 获取格子坐标，再用 sin() 和时间控制圆点的半径，做出沿对角线移动的波浪。',
    },
    en: {
      title: 'Animated Dot Patterns in GLSL',
      description: 'Tile a circle with fract(), identify each cell with floor(), and animate the radii with sin() to send a wave across a grid of dots.',
    },
  },
  '/lessons/07/': {
    zh: {
      title: '用 GLSL 绘制噪点渐变',
      description: '用 hash() 给三色径向渐变添加噪点，用 floor() 控制颗粒大小，再调整噪点强度。移动光源，观察为什么颗粒留在原地。',
    },
    en: {
      title: 'Grainy Gradients in GLSL',
      description: 'Add grain to a three-color radial gradient with hash(). Adjust grain size and strength independently and see why the texture stays still as the light moves.',
    },
  },
  '/lessons/08/': {
    zh: {
      title: '用 GLSL 绘制流动渐变',
      description: '从四个采样点出发，用双线性插值和 smoothstep() 生成平滑的灰度噪声图，再给噪声上色，用两组噪声扭曲采样位置，让颜色流动起来。',
    },
    en: {
      title: 'Flowing Gradients in GLSL',
      description: 'Build smooth value noise with bilinear interpolation and smoothstep(). Map the noise to an aurora palette and animate it by warping the sample coordinates.',
    },
  },
  '/lessons/09/': {
    zh: {
      title: '用 GLSL 将彩色图片转为灰度图',
      description: '用 sampler2D 传入小老虎的图片，通过 UV 坐标和 texture() 读取颜色，再用 dot() 计算加权灰度，拖动分隔线对比两种灰度算法。',
    },
    en: {
      title: 'Converting an Image to Grayscale in GLSL',
      description: 'Sample a tiger image with texture() and UV coordinates. Compare a simple RGB average with a weighted dot product using an interactive slider.',
    },
  },
  '/playground/': {
    zh: {
      title: '在线 GLSL 着色器编辑器 · Shader Playground',
      description: '在浏览器里编写和运行 GLSL 片元着色器。从课程示例或网格渐变实验开始，在右侧修改代码，在左侧查看运行结果。',
    },
    en: {
      title: 'Shader Playground – Online GLSL Editor',
      description: 'Write and run fragment shaders in an online GLSL editor. Start with a lesson example or a mesh gradient, then preview the result beside your code.',
    },
  },
};

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

export function addSeo(html: string, path: string) {
  if (path === '/motion/' || path.includes('/slides/')) {
    // Legacy redirect pages may omit the opening head tag.
    return html.replace(/<head>|<html[^>]*>(?!\s*<head>)/i, '$&\n    <meta name="robots" content="noindex">');
  }

  const key = path.replace(/^\/en\//, '/');
  const lang = path === key ? 'zh' : 'en';
  const { title: pageTitle, description } = pages[key]?.[lang] ?? {};
  if (!pageTitle || !description) throw new Error('Missing SEO metadata for ' + path);

  const home = origin + (lang === 'en' ? '/en/' : '/');
  const url = origin + path;
  const playground = key === '/playground/';
  const lesson = key !== '/' && !playground;
  const name = key.startsWith('/experiments/') ? pageTitle : lesson ? html.match(/<h1>([^<]+)<\/h1>/)?.[1] : playground ? 'Shader Playground' : course[lang];
  if (!name) throw new Error('Missing lesson heading for ' + path);
  const title = lesson ? pageTitle + ' · ' + course[lang] : pageTitle;

  const author = { '@type': 'Person', name: lang === 'en' ? 'Gavin' : '盖文' };
  const data: {
    '@context': string;
    '@type': 'Article' | 'WebApplication' | 'Course';
    '@id': string;
    name: string;
    url: string;
    description: string;
    inLanguage: 'en' | 'zh-CN';
    author: typeof author;
    headline?: string;
    isPartOf?: { '@type': 'Course'; '@id': string; name: string; url: string };
    image?: string;
    applicationCategory?: string;
    operatingSystem?: string;
    provider?: typeof author;
    hasPart?: { '@type': 'Article'; '@id': string; url: string }[];
  } = {
    '@context': 'https://schema.org',
    '@type': lesson ? 'Article' : playground ? 'WebApplication' : 'Course',
    '@id': url + (lesson ? '#article' : playground ? '#app' : '#course'),
    name, url, description, inLanguage: lang === 'en' ? 'en' : 'zh-CN', author,
  };
  if (lesson) {
    data.headline = name;
    if (key.startsWith('/lessons/')) data.isPartOf = { '@type': 'Course', '@id': home + '#course', name: course[lang], url: home };
    const cover = html.match(/class="cover"[^>]*>\s*<img src="([^"]+)"/)?.[1];
    if (cover) data.image = new URL(cover, url).href;
  } else if (playground) {
    data.applicationCategory = 'DeveloperApplication';
    data.operatingSystem = 'Any';
  } else {
    data.provider = author;
    data.hasPart = Object.keys(pages).filter(p => /^\/lessons\/\d/.test(p))
      .map(p => ({ '@type': 'Article', '@id': home + p.slice(1) + '#article', url: home + p.slice(1) }));
  }

  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${url}">`,
    `<link rel="alternate" hreflang="zh-Hans" href="${origin}${key}">`,
    ...(pages[key].en ? [`<link rel="alternate" hreflang="en" href="${origin}/en${key}">`] : []),
    `<link rel="alternate" hreflang="x-default" href="${origin}${key}">`,
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`,
  ];
  const titleTag = /^( *)<title>.*?<\/title>/m;
  if (!titleTag.test(html)) throw new Error('Missing title tag for ' + path);
  return html.replace(titleTag, (_, indent: string) => indent + tags.join('\n' + indent));
}

export function sitemap(paths: ReadonlySet<string>) {
  const entries: string[] = [];
  for (const key of Object.keys(pages)) {
    for (const path of (pages[key].en ? [key, '/en' + key] : [key])) {
      if (!paths.has(path)) throw new Error('Missing published page ' + path);
      entries.push(`  <url><loc>${origin}${path}</loc></url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
}
