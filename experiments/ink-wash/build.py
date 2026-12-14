"""Render the standalone Chinese experiment from its Markdown article."""
import re
from html import escape
from pathlib import Path

root = Path(__file__).parent
title, *blocks = (root / 'README.md').read_text().strip().split('\n\n')
title = escape(title.removeprefix('# '))
headline = title.replace('，', '，\n', 1)
headline = re.sub(r'水墨画|五款设计软件', r'<span class="brush">\g<0></span>', headline)
section_ids = {'After Effects': 'ae', '结论': 'conclusion'}
body = []

def inline(text):
    text = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', escape(text))
    text = re.sub(r'`([^`]+)`', r'<code>\1</code>', text)
    return re.sub(r'\[(.*?)\]\((.*?)\)', r'<a href="\2">\1</a>', text)


for block in blocks:
    if block.startswith('## '):
        heading = block[3:].strip()
        anchor = section_ids.get(heading) or re.sub(r'[^\w-]+', '-', heading.lower()).strip('-')
        body.append(f'<div class="slide-heading"><h2 id="{anchor}">{escape(heading)}</h2></div>')
    elif block.startswith('### '):
        body.append(f'<h3>{inline(block[4:])}</h3>')
    elif block.startswith('```'):
        language, content = block[3:-3].strip().split('\n', 1)
        label = '安装命令' if language == 'sh' else '提示词'
        body.append(f'<div class="sample {language}"><button hidden type="button">复制{label}</button>'
                    f'<pre><code>{escape(content)}</code></pre></div>')
    elif block.startswith('1. '):
        body.append('<ol>')
        for item in block.splitlines():
            body.append(f'<li>{inline(item.split(". ", 1)[1])}</li>')
        body.append('</ol>')
    elif block.startswith('|'):
        header, _, *rows = block.splitlines()
        body.append('<div class="comparison" tabindex="0" role="region" aria-label="五个平台的移植方法"><table><thead><tr>')
        for column in header.strip('|').split('|'):
            body.append(f'<th scope="col">{inline(column.strip())}</th>')
        body.append('</tr></thead><tbody>')
        for row in rows:
            label, *cells = row.strip('|').split('|')
            body.append(f'<tr><th scope="row">{inline(label.strip())}</th>')
            body.extend(f'<td>{inline(cell.strip())}</td>' for cell in cells)
            body.append('</tr>')
        body.append('</tbody></table></div>')
    elif block.startswith('!['):
        label, src = re.fullmatch(r'!\[(.*?)\]\((.*?)\)', block).groups()
        if src == 'shader-publish.jpg':
            body.append(f'<figure><a href="https://github.com/zhiyuang/shader-publish"><img loading="lazy" src="{src}" alt="{escape(label)}" width="2400" height="1080"></a></figure>')
            continue
        body.append(f'<figure id="webgl"><div class="single"><img src="{escape(src)}" alt="{escape(label)}" width="960" height="960"></div>'
                    f'<figcaption>{escape(label)} · Shader 原画</figcaption></figure>')
    else:
        body.append(f'<p>{inline(block)}</p>')

page = f'''<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{title}</title>
  <link rel="icon" href="../../assets/brand/favicon.svg">
  <link rel="stylesheet" href="article.css">
  <script defer src="../../lessons/playground/presets.js"></script>
  <script defer src="painting.js"></script>
  <script defer src="copy.js"></script>
</head>
<body>
<header class="coursebar">
  <nav aria-label="课程导航">
    <span class="brand"><a class="home-icon" href="../../index.html" aria-label="课程首页"><img width="26" height="26" src="../../assets/brand/course-mark.png" alt=""></a><span>给设计师的 Shader 课程</span></span>
    <a class="playground-nav" target="_blank" rel="noopener" href="../../lessons/playground/index.html?experiment=ink-wash">编辑原画代码</a>
  </nav>
</header>
<main>
<article>
  <header class="lesson-head">
    <div class="identity">
      <div class="experiment-line">
        <p class="eyebrow">创意技术实验</p>
        <nav class="platforms" aria-label="跳到各平台的移植介绍">
          <a href="#figma" title="Figma"><img src="icons/figma.svg" alt="Figma"></a>
          <a href="#framer" title="Framer"><img src="icons/framer.svg" alt="Framer"></a>
          <a href="#rive" title="Rive"><img src="icons/rive.svg" alt="Rive"></a>
          <a href="#ae" title="After Effects"><img src="icons/adobeaftereffects.svg" alt="After Effects"></a>
          <a href="#blender" title="Blender"><img src="icons/blender.svg" alt="Blender"></a>
        </nav>
      </div>
      <h1>{headline}</h1>
      <div class="byline">
        <span class="author"><img src="../../lessons/01-what-is-a-shader/slides/assets/presenter.png" width="24" height="24" alt="">盖文</span>
        <time datetime="2026-12-14">2026.12.14</time>
        <span class="duration"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9.25"/><path d="M12 6.5V12l3.5 2"/></svg>8 min 阅读时间</span>
      </div>
    </div>
  </header>
  {chr(10).join(body)}
</article>
</main>
</body>
</html>
'''
(root / 'index.html').write_text(page)
