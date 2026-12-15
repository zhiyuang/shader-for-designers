"""Render both editions of the standalone ink wash experiment."""
import re
from html import escape
from pathlib import Path

root = Path(__file__).parent


def inline(text):
    text = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', escape(text))
    text = re.sub(r'`([^`]+)`', r'<code>\1</code>', text)
    return re.sub(r'\[(.*?)\]\((.*?)\)', r'<a href="\2">\1</a>', text)


def build(en):
    directory = root / 'en' if en else root
    base = '../../../' if en else '../../'
    shared = '../' if en else ''
    edition = 'en/' if en else ''
    caption = 'Original shader' if en else 'Shader 原画'
    title, *blocks = (directory / 'README.md').read_text().strip().split('\n\n')
    title = escape(title.removeprefix('# '))
    headline = title if en else title.replace('，', '，\n', 1)
    highlights = r'ink landscape|five design apps' if en else r'水墨画|五款设计软件'
    headline = re.sub(highlights, r'<span class="brush">\g<0></span>', headline)
    section_ids = {'After Effects': 'ae', '结论': 'conclusion', 'What I learned': 'conclusion'}
    body = []
    for block in blocks:
        if block.startswith('## '):
            heading = block[3:].strip()
            anchor = section_ids.get(heading) or re.sub(r'[^\w-]+', '-', heading.lower()).strip('-')
            body.append(f'<div class="slide-heading"><h2 id="{anchor}">{escape(heading)}</h2></div>')
        elif block.startswith('### '):
            body.append(f'<h3>{inline(block[4:])}</h3>')
        elif block.startswith('```'):
            language, content = block[3:-3].strip().split('\n', 1)
            label = ('Copy command' if en else '复制安装命令') if language == 'sh' else ('Copy prompt' if en else '复制提示词')
            body.append(f'<div class="sample {language}"><button hidden type="button">{label}</button>'
                        f'<pre><code>{escape(content)}</code></pre></div>')
        elif block.startswith('1. '):
            body.append('<ol>')
            for item in block.splitlines():
                body.append(f'<li>{inline(item.split(". ", 1)[1])}</li>')
            body.append('</ol>')
        elif block.startswith('|'):
            header, _, *rows = block.splitlines()
            comparison = 'How the painting was ported to five apps' if en else '五个平台的移植方法'
            body.append(f'<div class="comparison" tabindex="0" role="region" aria-label="{comparison}"><table><thead><tr>')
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
            if Path(src).name == 'shader-publish.jpg':
                body.append(f'<figure><a href="https://github.com/zhiyuang/shader-publish"><img loading="lazy" src="{src}" alt="{escape(label)}" width="2400" height="1080"></a></figure>')
                continue
            body.append(f'<figure id="webgl"><div class="single"><img src="{escape(src)}" alt="{escape(label)}" width="960" height="960"></div>'
                        f'<figcaption>{escape(label)} · {caption}</figcaption></figure>')
        else:
            body.append(f'<p>{inline(block)}</p>')

    page = f'''<!doctype html>
<html lang="{'en' if en else 'zh-CN'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{title}</title>
  <link rel="icon" href="{base}assets/brand/favicon.svg">
  <link rel="stylesheet" href="{shared}article.css">
  <script defer src="{base}assets/scripts/course-language.js"></script>
  <script defer src="{base}lessons/playground/presets.js"></script>
  <script defer src="{shared}painting.js"></script>
  <script defer src="{shared}copy.js"></script>
</head>
<body>
<header class="coursebar">
  <nav aria-label="{'Course navigation' if en else '课程导航'}">
    <span class="brand"><a class="home-icon" href="{base}{edition}index.html" aria-label="{'Course homepage' if en else '课程首页'}"><img width="26" height="26" src="{base}assets/brand/course-mark.png" alt=""></a><span>{'Shader for Designers' if en else '给设计师的 Shader 课程'}</span></span>
    <a class="playground-nav" target="_blank" rel="noopener" href="{base}lessons/playground/{edition}index.html?experiment=ink-wash">{'Edit the shader' if en else '编辑原画代码'}</a>
    <span class="rule"></span>
    <a class="language" href="{'../index.html' if en else 'en/index.html'}" hreflang="{'zh-CN' if en else 'en'}">{'中文' if en else 'EN'}</a>
  </nav>
</header>
<main>
<article>
  <header class="lesson-head">
    <div class="identity">
      <div class="experiment-line">
        <p class="eyebrow">{'Creative experiment' if en else '创意技术实验'}</p>
        <nav class="platforms" aria-label="{'Jump to an app' if en else '跳到各平台的移植介绍'}">
          <a href="#figma" title="Figma"><img src="{shared}icons/figma.svg" alt="Figma"></a>
          <a href="#framer" title="Framer"><img src="{shared}icons/framer.svg" alt="Framer"></a>
          <a href="#rive" title="Rive"><img src="{shared}icons/rive.svg" alt="Rive"></a>
          <a href="#ae" title="After Effects"><img src="{shared}icons/adobeaftereffects.svg" alt="After Effects"></a>
          <a href="#blender" title="Blender"><img src="{shared}icons/blender.svg" alt="Blender"></a>
        </nav>
      </div>
      <h1>{headline}</h1>
      <div class="byline">
        <span class="author"><img src="{base}lessons/01-what-is-a-shader/slides/assets/presenter.png" width="24" height="24" alt="">{'Gavin' if en else '盖文'}</span>
        <time datetime="2026-12-14">2026.12.14</time>
        <span class="duration"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9.25"/><path d="M12 6.5V12l3.5 2"/></svg>{'5 min read' if en else '8 min 阅读时间'}</span>
      </div>
    </div>
  </header>
  {chr(10).join(body)}
</article>
</main>
</body>
</html>
'''
    (directory / 'index.html').write_text(page)


if __name__ == '__main__':
    build(False)
    build(True)
