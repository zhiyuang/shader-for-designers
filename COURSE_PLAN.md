# Open-source plan for Shader for Designers

This public edition covers the numbered episodes of the Chinese-language shader course. A designer arriving from a video should be able to find that episode’s code. Someone arriving through an article should be able to make the same visual without watching the video.

Keep the existing shader-tutorial project as the recording and presentation workspace. Bring over the learner-facing examples, diagrams, and useful interactive explanations episode by episode. Episode 01 introduces the course. Episode 02 starts the hands-on sequence. Keep the source numbering so links from videos remain recognizable.

## First collection

The following inventory comes from the local shader-tutorial checkout on December 10, 2026. Each row proposes one standalone article. Source paths are relative to that checkout. Availability here means teaching material exists locally. Public video availability has not been verified.

| Lesson | Proposed article and the experiment readers will try | Material to adapt |
| --- | --- | --- |
| 01 · What is a shader? | **How does changing a parameter change an image?** Follow a frame through the GPU, compare four design-tool examples, then move the pointer over a ripple grid. | The pipeline and tool clips, recorded narration, and interactive ripple in `course01/`. |
| 02 · Coordinates and color | **Make a gradient from pixel coordinates.** Predict the color at each corner, normalize the coordinates, then swap the red and green channels. | The coordinate board and editable examples in `course02/src/index.html` and `course02/src/editor.ts`. |
| 03 · Draw a circle | **Draw a circle by measuring distance.** Show distance as grayscale, turn it into a mask with `step`, then use `mix` to color both regions. Try a wider canvas and keep the circle round. | Follow the reveals in `course03/src/index.html` and `presentation.ts`. The separate `course03/shader.js` illustrates a conditional version. Use it only if explaining that variant. |
| 04 · Radial gradients and feathering | **Give a circle a gradient and a soft edge.** Use the same distance for two blends. Hold the gold-to-coral fill constant while changing the feather width, so readers can see exactly what the edge calculation controls. | `course04/src/final.frag`, the deck, and the narration draft in `course04/`. |
| 05 · Time and mouse input | **Make light follow the pointer and pulse in place.** Add pointer control first. Hold the pointer still, enable the time term, and watch the radius change independently. | A deck, narration draft, and working source files exist beyond the earlier roadmap preview. Match the example in `course05/src/spotlight.frag`, which uses `uMouse` and `uTime`. |

## What one public lesson contains

Use `lessons/01-what-is-a-shader/` as the pilot folder. Put the article in its `README.md`, the runnable example in `demo/`, and the figures used by the article in `images/`. Use the same layout for each numbered episode. The root README will index each published article and demo, with a video link when one is available. Start with Markdown and a browser demo so a website can be added later without rewriting the lessons.

Write the articles in Chinese to match the videos. Open with the finished visual and a specific observation the reader can test. For each step, pair the changed code with its visible effect. Use the original slide order and place the matching recorded narration beneath each slide. If the lesson recording or its transcript is missing, ask the author for the video before drafting the wording. Remove recording cues, explain inputs provided by the host, and finish with one small exercise and the expected visual result. Keep the complete runnable shader alongside the article so readers can recover after an edit.

## How the article and slides fit together

Use the article as the lesson entry point. Put **Open slides** and **Run demo** beside the finished preview. Keep the deck usable on its own for presentations. Give each slide its own section. Keep within-slide reveals together, and place the matching spoken explanation immediately below the slide. Use a still from the relevant slide inline, then link to the interactive slide when changing a value or stepping through a diagram adds something the still cannot show.

For Episode 04, the following themes can guide editing within its slide sequence:

| Article section | Existing slides to reuse | What the writing adds |
| --- | --- | --- |
| Soften the edge | Circle comparison, smoothstep curve, feathered circle | Trace one pixel from the inner edge of the feather band to the outer edge. Ask the reader to widen the band and predict which part of the disk changes. |
| Color the interior | Clamp curve, radial gradient, side-by-side gradient comparison | Explain why the center takes the first color and the rim takes the second. Let the reader compare a linear blend with an eased blend in the deck. |
| Combine the two | Final shader and disk | Follow the two uses of distance through the same shader. Changing the fill colors should leave the edge width unchanged. |

Episode 01 pairs two original clips and the interactive ripple slide with the article. Each embed links to the corresponding slide in the full deck. For later episodes, check how each deck opens a specific slide or reveal before linking to it.

## Release sequence

1. **Introduce the course with Episode 01.** Use the GPU pipeline clip, the parameter changes in four design tools, and the pointer-driven grid to connect rendering rules with visible changes.
2. **Complete the foundation with 02–04.** Keep the gradient, distance mask, and feathered disk runnable independently. Link the end of each article to the next experiment. For 03 and 04, compare a hard and a feathered edge at the same radius so the progression is visible.
3. **Add pointer interaction and motion in Episode 05.** Build 05 from the final disk in 04. Include a short motion preview or the interactive example itself because a still frame cannot demonstrate both behaviors.
4. **Extend as lessons are authored.** The source roadmap proposes 06 repeating dots, 07 a seamless loop, and 08 a ripple through the grid. Episode 09 on printed grain is tentative. Episode 10 starts image effects with a photo color reveal. Keep these in the roadmap until their teaching examples are ready.

## First public release decisions

Proposed split for the author's review: MIT for original example code and CC BY 4.0 for original article text and figures. Confirm the split before adding license files or publishing. Prefer frames rendered from the public demos. For outside images, fonts, or clips used in presentations, record the source and redistribution terms or replace them. Keep raw recordings, edit drafts, and build outputs in the production workspace.

Choose the public repository owner and name when the pilot is ready. Hosting the demos is a separate decision. The first release can be read in the repository and run locally.
