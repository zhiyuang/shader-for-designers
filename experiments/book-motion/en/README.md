# How to Vibe Code Website Animations

Hi, I’m Gavin. Today I’ll share the problems I ran into while animating the course homepage and what I learned along the way.

I run into a couple of problems when I vibe code animations.

1. I have a rough idea, but I struggle to pin down the details. I know I want a book with turning pages, for example. But how should the book sit? At what angle should the pages turn? Would it look better in 2D or 3D?
2. It’s hard to describe the details in the language of motion design. As a programmer, I know terms like fade, spring, morph, and scale. Without seeing them in action, though, I can’t tell which one to use or how to get the effect I want.

![Find references → Vibe Coding → Fine-tune by hand](../workflow.svg)

## Animating a page turn

I found [this page-turn video on Pinterest](https://www.pinterest.com/pin/868350371890928920/) and sent it to Codex. I asked it to use the video as a reference and code the animation for my course homepage.

Then I started fine-tuning the result. I paused both versions halfway through a turn and spotted the difference. The page in the first version from Codex curled like a magazine page. In the video, it stayed flat.

Drag the slider below and watch the edges of the two pages.

[Soft and rigid pages](#book)

> **Revision prompt · Reconstructed**
> The pages curl like a magazine. In the reference, each page stays flat like a thin board. Have it pivot along the spine without bending.

On the homepage, I used `BoxGeometry` in Three.js to make a thin board and shifted it half a page width to the right. That put the pivot on its left edge.

## Three more animations

The book gives you one lesson at a time. **What if I want you to see the whole collection at a glance?**

### 01　Stand the books upright

[Interactive bookshelf](#books)

> **My revision prompt**
> The animation in the original video is smoother. Notice the perspective on the books to the left of the open one.

Look to the left of the open cover. Each spine reveals a thin sliver of the cover receding behind it. On the right, you see almost nothing but spines. I originally had both sides facing straight ahead. It took another look at the reference to spot the difference.

Once I changed the angle, thin vertical streaks appeared under the books. I’d given the spine and the cover separate shadows. As the cover turned sideways, its shadow narrowed to a line. I moved the shadow **under the whole book** and varied its width with the angle. Hover over a spine to see the gap open up as the book lifts.

### 02　Arrange the covers along an arc

[Arc carousel](#arc)

I gave each cover an angle and used `sin` and `cos` to position it along the arc. The closer a cover gets to the center, the larger and straighter it stands. My first version cropped everything into squares and cut off the titles. Restoring the original 2:3 proportions made them feel like books again.

The detail I kept replaying was the row of dots. Watch one transition. The dark bar shrinks and fades as the next dot stretches and darkens. The two changes take 240 milliseconds together. For a moment you can see two short bars.

### 03　Stack the covers on a table

[Stacked cards](#stack)

The top cover flies out to the left and the next one rises. **When should the departing cover go to the bottom?**

Change its `z-index` immediately and it vanishes in front of you. I wait until the cover clears the rest of the pile, move it to the bottom, then slide it back in. Click the left arrow to watch the sequence in reverse.

## What I learned

Even with images and videos as references, I found it hard to reproduce a web animation exactly. It takes a good eye for design, especially a feel for how things move.

For comparison, I put each of my three animations in its own HTML file. In my experience, using HTML as a reference makes vibe coding much more accurate because code is what coding agents understand best. You can [download the files](../../../motion/index.html) and try it yourself.
