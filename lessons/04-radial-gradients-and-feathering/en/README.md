# Radial Gradients and Feathering

Shader for Designers · Lesson 04

[Open full slide deck](../../../slides/04-radial-gradients-and-feathering/en/index.html)

## Radial gradients and feathering

[Radial gradients and feathering](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-1)

Hi everyone! Today we’ll draw a gradient and feather its edge in a shader. Let’s look at the effect first. We’ve taken the circle from the last lesson and added a golden gradient that spreads outward from the center. At the edge, the color gradually fades into the deep purple background.

Watch what happens when I narrow the feather width. The edge becomes sharp, but the gold-to-coral gradient inside the circle is still there. Now I’ll reduce the gradient range. **See how the golden area shrinks?** If I change the radius of the whole circle, both the gradient and the feathering change with it. Let’s see how to build that.

## The circle from Lesson 3

[The circle from Lesson 3](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-2)

Last time, we calculated the distance `d` from each pixel to the center and used `step` to compare it with `radius`. Below the radius, the result is 0. At or beyond the radius, it’s 1. When we mix the colors, those are our only two choices, which gives the circle its sharp edge.

**What if we want values somewhere between 0 and 1?** For that, we need a function that gives us a gradual transition.

## Three ways to change a value

[Three ways to change a value](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-3)

Today we’ll look at two useful functions, `smoothstep` and `clamp`. On the left is the `step` function we just used. It returns 0 all the way up to the threshold. As soon as it reaches the threshold, it jumps to 1.

At the upper right is `smoothstep`. It follows an S-shaped curve. The value **changes slowly at first, picks up speed in the middle, and slows down again as it approaches 1**.

At the lower right is `clamp`. In this graph we’ve set the range to 0 through 1. The middle section is a straight line, so the change is linear. Outside that range, the output stays at the nearest endpoint. Let’s start with `smoothstep` and use it to soften the edge of our circle.

## Feathering an edge with smoothstep

[Feathering an edge with smoothstep](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-4)

`smoothstep` takes three arguments. The first two tell it where the transition starts and ends. The third is the position we want to test. For our circle, that’s the distance `d` from the pixel to the center.

Follow the graph on the left. Before `edge0`, the output stays at 0. At `edge0`, the curve slowly starts to rise. Halfway between the edges, the result is exactly 0.5. At `edge1`, it reaches 1 and stays there.

The formula in the small box on the right describes that curve. If you work with animation, it might remind you of an ease-in, ease-out curve.

## Drawing the soft edge

[Drawing the soft edge](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-5)

Let’s return to the code and replace the `step` line with `smoothstep`. Our radius is 0.25. We start the transition at the radius minus 0.08, which is 0.17. It ends at the radius, 0.25.

From the center out to 0.17, every pixel stays coral. As we move farther out, the background color gradually mixes in. At the edge of the circle, the pixel is entirely deep purple.

Try changing 0.08 to 0.02 and running the shader. The edge looks much sharper. We’ve **squeezed the same color transition into a narrower ring**. This is the value we were changing with the feather-width slider at the start.

## Keeping a value in range with clamp

[Keeping a value in range with clamp](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-6)

Now let’s look at `clamp`. With `smoothstep`, the value we’re testing comes last. With `clamp`, it comes first. The expression `clamp(x, min, max)` keeps `x` between `min` and `max`.

Suppose the limits are 0 and 1. If `x` is 0.4, the output stays at 0.4. Put in 1.3 and you get 1. Put in any negative number and you get 0. That’s why the graph on the left has a straight sloping line in the middle and horizontal lines at both ends. **What will that look like as a gradient?**

## Drawing a radial gradient with clamp

[Drawing a radial gradient with clamp](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-7)

We start with `d / radius`, the distance from the current point to the center divided by the radius. Then `clamp` keeps that ratio between 0 and 1. **The blend changes linearly with distance**.

At the center, the distance is 0, so the result after `clamp` is also 0 and the color is coral. Halfway out, the distance divided by the radius is 0.5. The blend is half coral and half deep purple.

At the edge, `d` divided by the radius is exactly 1, and the color is deep purple. Move beyond the circle and the ratio exceeds 1, but the outer `clamp` holds it at 1. That leaves the entire area outside the circle the same background color.

## Two radial gradients side by side

[Two radial gradients side by side](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-8)

Let’s compare `smoothstep` and `clamp`. Both circles have the same center, radius, and colors. Both take the distance divided by the radius as input. The left uses `smoothstep`, and the right uses `clamp`. This time, both transitions run all the way from the center to the edge so we can compare the curves directly.

Look just at the center of each circle. Both are coral. Now look at the ring halfway out. The colors there are essentially the same, too.

The difference is easier to see near the center, where `smoothstep` holds on to more coral, and near the edge, where it holds on to more deep purple. With `clamp`, the color changes at a steady rate from the center to the edge. Think back to the two curves. The S-shaped curve changes more slowly at both ends, so those colors extend over more of the circle.

## Combining the gradient and the feathered edge

[Combining the gradient and the feathered edge](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-9)

Now let’s use both functions on one circle. We’ll add a golden gradient that spreads outward from the center. Look at the two highlighted lines on the right. Each controls a different color blend.

The first uses `clamp` to calculate the linear blend factor `t`. The next `mix` uses that ratio to blend gold and coral. The second highlighted line calculates `edge`, which controls the feathering. The radius is 0.42 and the feather width is 0.15. From the center out to 0.27, all we see is `disk`, the gradient color we already calculated. Beyond 0.27, the background starts to mix in. At 0.42, the pixel is entirely background color.

Let’s change the range of the gold. In the calculation for `t`, replace the divisor `radius` with `(0.2 * radius)`. That brings the gold closer to the center. Now change `feather` from 0.15 to 0.01 and run the shader again. **See how the soft band around the edge gets narrower?**

We’ve arrived at the effect from the beginning of the lesson. Those sliders were changing these very parameters.

## Recap

[Recap](../../../slides/04-radial-gradients-and-feathering/en/index.html#slide-10)

Today we used two functions you’ll see often in shaders. `clamp` keeps a value within a range, preserving the linear change between the limits. Think of `smoothstep` alongside the `step` function we learned earlier. It limits the output too, but gives us an S-shaped transition in between.

We’ll use both `clamp` and `smoothstep` again as we write more shaders. Thanks, everyone. That’s it for today!
