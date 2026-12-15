# Dot Patterns

Shader for Designers · Lesson 06

[Open full slide deck](../../../slides/06-dot-patterns/en/index.html)

## The finished effect

[The finished effect](../../../slides/06-dot-patterns/en/index.html#slide-1)

Hi everyone. Last time we used `sin()` to make a circle grow and shrink. Today, let’s try that with 225 circles.

**Which way are the dots moving?** It looks like a wave is traveling up and to the right. Pick one dot and watch it for a moment. Its center stays put. **The dots grow and shrink at slightly different times.** That little delay is what we see as a wave.

## Lesson 3 review: Draw a circle

[Lesson 3 review: Draw a circle](../../../slides/06-dot-patterns/en/index.html#slide-2)

Let’s go back to the circle we drew in Lesson 3. We divide `gl_FragCoord.xy` by `uResolution` to get `uv`. Both coordinates run from 0 to 1, so the center of the canvas is `(0.5, 0.5)`. We set the radius to `0.25`.

For each pixel, `length(uv - center)` gives us the distance to the center. If it’s less than the radius, we color the pixel coral. Otherwise, we use the dark purple background.

**How could we draw nine circles with that same code?**

## Use fract() to turn one circle into a 3 × 3 grid

[Use fract() to turn one circle into a 3 × 3 grid](../../../slides/06-dot-patterns/en/index.html#slide-3)

Click an empty spot on the slide. We’ve added one line, `uv = uv * 3.0;`. Both axes now run from 0 to 3. The center is still at `(0.5, 0.5)`, so the circle sits in the bottom left square.

Click again. This time we’ve added `uv = fract(uv);`. Now we have nine circles. Look at the centers along the bottom row. Their x coordinates are `0.5`, `1.5` and `2.5`. Take the fractional part of each and we get `0.5` every time.

The same thing happens along the y axis. **Each square gets its own coordinate system**, with a center at `(0.5, 0.5)`. Our original circle code now works in all nine squares.

## Use fract() to get the fractional part

[Use fract() to get the fractional part](../../../slides/06-dot-patterns/en/index.html#slide-4)

Let’s look at `fract()` on its own. It takes a number and subtracts the result of rounding it down. For example, `fract(1.8)` gives us `1.8 - 1.0`, or `0.8`.

Click to bring up the slider. Drag it slowly from `0.99` to `1.00`. **What happens when we reach 1?** The value drops straight back to 0. Keep dragging and you’ll see the same thing at 2.

That’s what the sawtooth shape tells us. Each time we enter a new cell, we start measuring from its left edge again. With a `vec2`, `fract()` does this separately for both coordinates.

## Use floor() to find each cell and vary the radius

[Use floor() to find each cell and vary the radius](../../../slides/06-dot-patterns/en/index.html#slide-5)

All nine circles are the same size now. **If we want to change just one of them, how do we know which cell we’re in?**

Let’s keep the whole-number part before we call `fract()`. For a point at `(2.4, 1.7)`, `floor(uv)` gives us `(2, 1)`, and `fract(uv)` gives us `(0.4, 0.7)`. One tells us **which cell we’re in**, the other **where we are inside it**.

Click once. We’re using the column number, `id.x`, to set the radius. As we move right, the radii go from `0.10` to `0.14` to `0.18`. The circles in each column still match.

Click again. With three cells per row, we can number them from 0 to 8 using `n = id.x + 3.0 * id.y`. Cell `(2, 1)` is number 5, so its radius is `0.10 + 0.04 * 5.0`, or `0.30`.

## Use floor() to round down

[Use floor() to round down](../../../slides/06-dot-patterns/en/index.html#slide-6)

Let’s see why the column number stays the same across a whole cell. `floor()` gives us the largest integer less than or equal to the input. For instance, `floor(1.8)` is `1.0`. With a negative number, we still round down, so `floor(-0.2)` is `-1.0`.

Click to reveal the slider. Drag from `1.00` to `1.99`. The marker moves, but column 1 stays lit. At `2.00`, the next column lights up. That’s one step on the graph.

Think back to the sawtooth. At the very moment `fract()` goes back to 0, `floor()` steps up by 1.

## Make a wave with cell coordinates and sin()

[Make a wave with cell coordinates and sin()](../../../slides/06-dot-patterns/en/index.html#slide-7)

Let’s increase the grid to 15 × 15 and start with a radius of `0.22`. We’ll use `id` for the cell coordinates and `cell` for the position inside each cell.

Click once. We multiply the column number by `0.70` and pass the result to `sin()`. Each column is now 0.70 radians further along the same sine wave. With `radius = 0.22 + 0.13 * wave`, the radius varies from `0.09` to `0.35`.

Click again. We add `id.y * 0.42` to the phase. Each row starts a little further along the wave, so the largest dots shift to the left as we go up. Now we have diagonal stripes.

**How do we get those stripes moving?** Click one more time. Inside `sin()`, we subtract `6.2831853 * uTime / 4.0` from the phase. Every four seconds we’ve subtracted a full turn, and the pattern repeats.

Try changing the minus sign to a plus and click Run Shader. The wave travels the other way. Watch a single dot again. Its center is still right where we drew it.
