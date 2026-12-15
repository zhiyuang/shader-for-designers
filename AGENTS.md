# Shader course

This project adapts the numbered lessons from `../shader-tutorial/courseNN/` into Chinese articles. Keep the original lesson numbers. Standalone practical lessons are outside this collection. Use [Lesson 5](lessons/05-animation-and-interaction/) as a working example of the article layout and embedded deck.

## Slides and narration

- Read the original deck and its navigation code before outlining the article. Keep the original slide titles and order. Give each narrated slide one section, with the slide first and its matching narration directly underneath. Keep successive reveals on the same slide.
- Use the author’s captions when available. Otherwise, look for the supplied recording in the project root or lesson folders and transcribe it locally. If neither captions nor a recording is available, ask the author for the video before drafting prose. A planning script can help check terminology, but it does not establish what the author said.
- Match speech to what is shown in the recording. If the recording opens on the first demo, use the original cover in the header without inventing a separate cover narration. Respect lesson-specific requests to omit a slide.
- Preserve the author’s Chinese voice, examples, sequence, and values. Join short caption lines into paragraphs and lightly clean up repetitions, punctuation, and recognition errors. Check GLSL identifiers and numeric values against the slide code. Keep timestamps, recording cues, transcript labels, and links to raw audio or timestamped transcripts out of the reader-facing page and deck.

## Page and interactions

- In English and Chinese lesson narration, wrap literal shader identifiers, types, function calls, and short expressions in Markdown backticks. For example, write “Call `length(uv)`” or “调用 `length(uv)`”. Keep ordinary terms such as “distance” and “距离” in the reading font. Render backticks as `<code>` and reuse the shared `article > p code` style in `src/styles/lesson.css` for both languages.
- In both article languages, use Markdown **strong emphasis** (e.g. `**the distance to the center**`) for a few phrases that explain a core idea or connect a parameter to a visible result. Select corresponding ideas in each language using the author’s existing wording. Keep emphasis sparse and use the shared article style. Highlight each direct question in the narration, including its question mark, with the same strong emphasis. Leave literal code in backticks.
- Keep article Markdown, pages, and covers in `lessons/NN-slug/` and slide decks in `slides/NN-slug/`. Use each directory’s `en/` subdirectory for English. Link to decks from Markdown using relative paths. The publisher preserves the original public deck URLs. Keep section anchors aligned across languages.

- Use the shared sticky course bar on both languages. Lesson links keep the selected language, and the language switch preserves the section. Use Gavin for the English byline and 盖文 for Chinese.
- Reuse `src/styles/lesson.css`. Keep the original cover, lesson number and title, small avatar and author name 盖文, one 打开完整课件 link in the header, and a collapsible 本课目录. Keep slide numbers, headings, and responsive slide dimensions consistent with the other articles. Omit per-section deck links from the rendered page.
- Open each embed on its assigned slide and keep it there so the narration stays paired with the visual. Preserve the original within-slide reveals, pointer tracking, sliders, code editing, and shader execution wherever the deck provides them. The complete deck must still navigate normally.
- Show the shared animated cursor hint beside slides where clicking the background reveals another step. Use the still cursor for reduced motion. Static slides, automatic animation, and slides operated only through a slider or button do not need a background-click hint.

## Build and check

- Edit homepage markup in `src/home/template.html` and text in `src/home/zh.json` and `src/home/en.json`. Run `npm run pages` to regenerate both ignored homepage files.
- Run `npm run pages` before the first preview and after changing browser scripts or shared CSS. Edit shared styles in `src/styles/`. The build generates `assets/styles/` and `assets/scripts/`.

- Edit the article in `lessons/NN-slug/README.md`. Run `npm run lessons -- NN` to rebuild both languages with `tools/build-lessons.ts`. Run `npm run lessons` after adding a lesson or changing a title to refresh all navigation. When changing a compiled deck, edit its source and rebuild the bundled HTML too. For a new lesson, add the article, Markdown, and full-deck links to the root README.
- Use 霞鹜文楷 (LXGW WenKai) for Chinese reading text and the shared Source Serif 4 subset for English narration. Regenerate the lesson’s WOFF subset after changing the wording, following the [font bundle instructions](assets/fonts/lxgw-wenkai/README.md). Keep the full font outside the project.
- Open the rendered article locally. Check the section order, matching text, contents links, and full-deck link. Exercise the interactions the lesson actually teaches, including the last reveal in an embed and any Run Shader button. Give the author a direct preview link and identify whether the wording came from supplied captions or a transcription.
- Keep raw recordings out of the published assets. Clean up temporary audio, frames, transcripts, and build tooling created for the task. Remove the author’s copied video when asked, and limit removal to the specified project copy.
