"""Rebuild the offline article preview from the lesson Markdown and slide HTML."""
from pathlib import Path
from textwrap import indent
from html import escape
import re

REVEALS = {
    "02": {"slide-3", "slide-4", "slide-5"},
    "03": {"slide-1", "slide-3", "slide-4", "slide-5", "slide-7", "slide-8"},
    "05": {"slide-3", "slide-4", "slide-5"},
}
def inline(s):
    s = escape(s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', s)

def figure(label, slide, en, assets, deck, number):
    frame = f'<iframe loading="lazy" title="{escape(label)}" src="{deck}?embed=1#{slide}"></iframe>'
    if slide not in REVEALS.get(number, set()):
        return f'<figure>\n  {frame}\n</figure>'
    hint = ('<figcaption class="click-hint">\n    <picture>\n      '
            f'<source media="(prefers-reduced-motion: reduce)" srcset="{assets}hints/click-still.png">\n      '
            f'<img loading="lazy" src="{assets}hints/click.gif" width="32" height="32" alt="">'
            '\n    </picture>\n    <span>点课件空白处<br>看下一步</span>\n  </figcaption>')
    if en:
        hint = hint.replace("点课件空白处<br>看下一步", "Click blank space<br> to continue")
    return f'<figure class="click-reveal">\n  {frame}\n  {hint}\n</figure>' 

def build(root, en):
    output = root / "en" if en else root
    output.mkdir(parents=True, exist_ok=True)
    lessons = "../../" if en else "../"
    lesson = "../" if en else ""
    assets = lessons + "../assets/"
    contents, unit = ("Contents", "sections") if en else ("本课目录", "个小节")
    parts = []
    title, metadata, *blocks = (output / 'README.md').read_text().strip().split('\n\n')
    sections = []
    deck_link = next(block for block in blocks if re.fullmatch(r'\[[^\]]+\]\(slides/(?:dist/)?index\.html\)', block))
    blocks.remove(deck_link)
    deck = deck_link.split("](", 1)[1][:-1]
    for block in blocks:
        m = re.fullmatch(r'\[([^\]]+)\]\((' + re.escape(deck) + r'#([a-z0-9-]+))\)', block)
        if m:
            label, url, slide = m.groups()
            parts.append(f'<div class="slide-heading">\n  <h2 id="section-{n}"><span aria-hidden="true">{n:02}</span>{heading}</h2>\n</div>')
            parts.append(figure(label, slide, en, assets, deck, root.name[:2]))
        elif block.startswith('# '):
            parts.append('<h1>'+inline(block[2:])+'</h1>')
        elif block.startswith('## '):
            n = len(sections) + 1
            heading = inline(block[3:])
            sections.append(f'<li><a href="#section-{n}"><span>{n:02}</span>{heading}</a></li>')
        elif block.startswith('```'):
            parts.append('<pre><code>'+escape('\n'.join(block.splitlines()[1:-1]))+'</code></pre>')
        else:
            parts.append('<p>'+inline(block)+'</p>')
    toc = indent("\n".join(sections), "      ")
    header = f"""<header class="lesson-head">
  <div class="cover" aria-hidden="true">
    <img src="cover.png" width="1920" height="1080" alt="">
  </div>
  <div class="identity">
    <p class="eyebrow">{inline(metadata)}</p>
    <h1>{inline(title.removeprefix('# '))}</h1>
    <div class="deck-link">
      <span class="author"><img src="{lessons}01-what-is-a-shader/slides/assets/presenter.png" width="18" height="18" alt="">{'Gavin' if en else '盖文'}</span>
      {inline(deck_link)}
    </div>
  </div>
</header>
<details class="contents">
  <summary>{contents} <span>{len(sections)} {unit}</span></summary>
  <nav aria-label="{contents}">
    <ol>
{toc}
    </ol>
  </nav>
</details>"""
    lang = "en" if en else "zh-CN"
    article = "\n".join("        " + part if part.startswith("<pre>") else indent(part, "        ") for part in [header, *parts, related_lessons(root, en)])
    (output / "index.html").write_text(f"""<!doctype html>
<html lang="{lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>{escape(title[2:])} · Shader for Designers</title>
    <link rel="icon" href="{assets}brand/favicon.svg">
    <link rel="stylesheet" href="{lesson}article.css">
    <script defer src="{assets}scripts/course-language.js"></script>
    <script defer src="{assets}scripts/course-analytics.js"></script>
    <script defer src="{assets}scripts/topbar.js"></script>
  </head>
  <body>
{indent(topbar(root, en), '    ')}
    <main>
      <article>
{article}
      </article>
    </main>
  </body>
</html>
""")

def playground_href(root, en):
    prefix = "../../" if en else "../"
    language_dir = "en/" if en else ""
    return escape(f"{prefix}playground/{language_dir}index.html?lesson={root.name[:2]}")


def related_lessons(root, en):
    number = int(root.name[:2])
    source_path = "en/README.md" if en else "README.md"
    candidates = [p for p in root.parent.glob("[0-9][0-9]-*")
                  if p != root and (p / source_path).is_file()]
    candidates.sort(key=lambda p: (abs(int(p.name[:2]) - number), -int(p.name[:2])))
    if not candidates:
        return ""
    heading = "Keep learning" if en else "继续学习"
    links = []
    for p in candidates[:2]:
        title = (p / source_path).read_text().splitlines()[0].removeprefix("# ")
        num = p.name[:2]
        label = f"Lesson {num}" if en else f"第 {num} 课"
        href = f"../../{p.name}/en/index.html" if en else f"../{p.name}/index.html"
        links.append(f'<a href="{href}"><small>{label}</small>{escape(title)}</a>')
    return (f'<nav class="related-lessons" aria-labelledby="related-lessons">\n'
            f'  <h2 id="related-lessons">{heading}</h2>\n'
            f'  <div>{"".join(links)}</div>\n'
            f'  <a class="playground-link" href="{playground_href(root, en)}">'
            f'{("Try this shader in the playground" if en else "在 Playground 中试试本课的 Shader")} &rarr;</a>\n</nav>')


def topbar(root, en):
    course = "Shader for Designers" if en else "给设计师的 Shader 课程"
    lessons = "../../" if en else "../"
    assets = lessons + "../assets/"
    number = f"Lesson {root.name[:2]}" if en else f"第 {root.name[:2]} 课"
    rows = []
    for p in sorted(root.parent.glob("[0-9][0-9]-*")):
        source = p / ("en/README.md" if en else "README.md")
        if not source.exists():
            source = p / "README.md"
        title = source.read_text().splitlines()[0][2:]
        current = ' aria-current="page"' if p == root else ''
        href = f"{lessons}{p.name}/en/" if en and (p / "en/README.md").exists() else f"{lessons}{p.name}/index.html"
        rows.append(f'<a href="{href}"{current}><small>{p.name[:2]}</small>{escape(title)}</a>')
    globe = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>'
    links = indent("\n".join(rows), "        ")
    return f"""<header class="coursebar">
  <nav aria-label="{'Course navigation' if en else '课程导航'}">
    <span class="brand">
      <a class="home-icon" href="{lessons}../{'en/' if en else ''}index.html" aria-label="{'Course homepage' if en else '课程首页'}"><img width="26" height="26" src="{assets}brand/course-mark.png" alt=""></a>
      <span>{course}</span>
    </span>
    <a class="playground-nav" target="_blank" rel="noopener" href="{playground_href(root, en)}">{'Playground' if en else '动手试一试'}</a>
    <details class="picker">
      <summary>{number}<i aria-hidden="true"></i></summary>
      <div class="options">
{links}
      </div>
    </details>
    <span class="rule"></span>
    <a class="language" href="{'../' if en else 'en/'}" hreflang="{'zh-CN' if en else 'en'}" aria-label="{'切换到中文' if en else 'Switch to English'}">
      {globe}
      <span lang="{'zh-CN' if en else 'en'}">{'中文' if en else 'EN'}</span>
    </a>
    <a class="github-link" target="_blank" rel="noopener" href="https://github.com/zhiyuang/shader-for-designers" aria-label="{'View course source on GitHub' if en else '在 GitHub 上查看课程源码'}" title="{'View course source on GitHub' if en else '在 GitHub 上查看课程源码'}"><img src="{assets}brand/github.svg" width="18" height="18" alt=""></a>
  </nav>
</header>"""

