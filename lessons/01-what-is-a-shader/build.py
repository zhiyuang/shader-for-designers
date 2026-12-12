"""Build the two articles and their single-slide illustrations from the Markdown and decks."""
from html import escape
from pathlib import Path
import posixpath
import re
import sys
from textwrap import indent

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parents[1] / "tools"))
from lesson_page import inline, related_lessons, topbar


def relocate_markup(html, prefix):
    """Keep local media paths valid when a slide appears in a different directory."""
    def rewrite(match):
        attribute, url = match.groups()
        if re.match(r'^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|/)', url):
            return match[0]
        return f'{attribute}="{posixpath.normpath(posixpath.join(prefix, url))}"'
    return re.sub(r'(src|poster|href)="([^"#]+)"', rewrite, html)


def figure(directory, label, slide, deck, en):
    shared = "../../slides/" if en else "../slides/"
    match = re.search(r'<section\b[^>]*\bid="' + re.escape(slide) + r'"[^>]*>.*?</section>', deck, re.S)
    section = match[0].replace(" hidden", "", 1)
    if slide.startswith("video-"):
        video = re.search(r"<video\b.*?</video>", section, re.S)[0]
        video = video.replace("<video ", '<video controls style="display:block;width:100%;height:auto" ', 1)
        return f"<figure>\n{indent(relocate_markup(video, 'slides/'), '  ')}\n</figure>"

    # The extracted figure is a sibling of its deck directory in both languages.
    section = relocate_markup(section, "../slides/")
    script = f'\n    <script defer src="{shared}course-demos.js"></script>' if "data-demo-slide" in section else ""
    document = f"""<!doctype html>
<html lang="{'en' if en else 'zh-CN'}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>{escape(label)}</title>
    <link rel="stylesheet" href="{shared}slides.css">{script}
  </head>
  <body>
    {section}
  </body>
</html>
"""
    (directory / "figures" / f"{slide}.html").write_text(document)
    return f'<figure>\n  <iframe loading="lazy" title="{escape(label)}" src="figures/{slide}.html"></iframe>\n</figure>'


def build(en):
    directory = root / "en" if en else root
    (directory / "figures").mkdir(exist_ok=True)
    title, metadata, deck_link, *blocks = (directory / "README.md").read_text().strip().split("\n\n")
    deck = (directory / "slides/index.html").read_text()
    deck_label, deck_url = re.fullmatch(r"\[([^\]]+)\]\(([^)]+)\)", deck_link).groups()
    toc, parts = [], []
    for block in blocks:
        if block.startswith("## "):
            heading = escape(block[3:])
            number = len(toc) + 1
            number_html = f'<span aria-hidden="true">{number:02}</span>'
            toc.append(f'<li><a href="#section-{number}">{number_html}{heading}</a></li>')
            parts.append(f'<div class="slide-heading">\n  <h2 id="section-{number}">{number_html}{heading}</h2>\n</div>')
        elif match := re.fullmatch(r'\[([^\]]+)\]\(slides/index\.html#([a-z0-9-]+)\)', block):
            parts.append(figure(directory, *match.groups(), deck, en))
        else:
            parts.append(f'<p>{inline(block)}</p>')
    shared = "../" if en else ""
    assets = "../../../assets" if en else "../../assets"
    contents = "Contents" if en else "本课目录"
    title = escape(title.removeprefix("# "))
    cover = ('<img src="cover.png" width="960" height="540" alt="">'
             if en else '<img src="slides/assets/course-cover.webp" width="1920" height="1080" alt="">'
             '<div>给设计师的<br><b>shader</b> 课程</div>')
    document = f"""<!doctype html>
<html lang="{'en' if en else 'zh-CN'}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>{title} · {'Shader for Designers' if en else '给设计师的 Shader 课程'}</title>
    <link rel="icon" href="{assets}/brand/favicon.svg">
    <link rel="stylesheet" href="{shared}article.css">
    <script defer src="{assets}/scripts/course-language.js"></script>
    <script defer src="{assets}/scripts/course-analytics.js"></script>
    <script defer src="{assets}/scripts/topbar.js"></script>
  </head>
  <body>
{indent(topbar(root, en), '    ')}
    <main>
      <article>
        <header class="lesson-head">
          <div class="cover" aria-hidden="true">
            {cover}
          </div>
          <div class="identity">
            <p class="eyebrow">{escape(metadata)}</p>
            <h1>{title}</h1>
            <div class="deck-link">
              <span class="author"><img src="{shared}slides/assets/presenter.png" width="18" height="18" alt="">{'Gavin' if en else '盖文'}</span>
              <a href="{escape(deck_url)}">{escape(deck_label)}</a>
            </div>
          </div>
        </header>
        <details class="contents">
          <summary>{contents} <span>{len(toc)} {'sections' if en else '个小节'}</span></summary>
          <nav aria-label="{contents}">
            <ol>
{indent(chr(10).join(toc), '              ')}
            </ol>
          </nav>
        </details>
{indent(chr(10).join([*parts, related_lessons(root, en)]), '        ')}
      </article>
    </main>
  </body>
</html>
"""
    (directory / "index.html").write_text(document)


if __name__ == "__main__":
    build(False)
    build(True)
