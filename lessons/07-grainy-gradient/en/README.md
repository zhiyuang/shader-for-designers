# Grainy Gradient

Shader for Designers · Lesson 07

[Open full slide deck](../../../slides/07-grainy-gradient/en/index.html)

## Final Result

[Final Result](../../../slides/07-grainy-gradient/en/index.html#slide-1)

Hi everyone. Last time we drew 225 circles. Today we’ll make the dots much smaller, all the way down to a single pixel. Let’s see what that looks like.

Look at the patch of coral in the middle. Press and hold the mouse button. See how smoothly one color blends into the next. Release it, and a fine layer of grain appears. That’s the gradient we’re going to make today.

I’ll move the pointer slowly to the right. Pick a dark speck and watch it for a moment. **Does it move to the right along with the light?**

The light’s over on the right now, but the speck is still where it started. Let’s take the grain away for a moment and see how to draw the gradient underneath.

## Draw a Three-Color Radial Gradient

[Draw a Three-Color Radial Gradient](../../../slides/07-grainy-gradient/en/index.html#slide-2)

We drew a radial gradient in Lesson 4. **How do we add a third color?**

Let’s place the center near the bottom left, at `(0.13, 0.14)`. As before, we use `length(uv - center)` to find the distance from the current pixel to the center. Divide by the radius to get `d`. Here the radius is `1.0`.

Look from the bottom left toward the top right. The gold gradually turns coral, and farther out the coral turns deep purple.

We’ll draw that in two passes through `mix()`. First, use `smoothstep(0.0, 0.56, d)` to tell `mix()` how much to blend the gold toward coral.

Then take **the color we just mixed** and blend it toward deep purple. This transition starts at a distance of `0.5`. By `0.96`, the color is entirely purple.

That’s our gradient. Now let’s look at the grain on its own.

## Give Each Pixel a Random Value

[Give Each Pixel a Random Value](../../../slides/07-grainy-gradient/en/index.html#slide-3)

Take away the colors underneath and we’re left with a field of tiny black and white dots.

Look at the line `float gray = hash(gl_FragCoord.xy);`. We pass the pixel’s coordinates to the `hash()` function above. It gives us a number from 0 up to, but never including, 1.

We use that same number for red, green and blue. The closer it is to 0, the darker the pixel. The closer it is to 1, the lighter the pixel. One pixel might be bright and its neighbor quite dark.

**If the values are random, will the dots change places when we run the shader again?**

Click Run Shader. Click it again. The picture hasn’t changed at all.

Click the background to look at the three lines inside the function.

There are many ways to write a `hash()` function. We’ve picked one of them here. You can leave the numbers and the formula on the slide. For now, remember that we give it a coordinate and get a number that looks random. **The same coordinates give us the same number every time.**

On the first line, `pixel.xyx` gives us three numbers, the horizontal coordinate, the vertical coordinate and the horizontal coordinate again. Multiply each by `0.1031`, then use `fract()` from last time to keep the fractional parts. That gives us `p`.

The second line is a little longer. Let’s start with what it does. We use `dot()` to get a single number and add it to each of the three components of `p`.

Finally, add the first two components, multiply the sum by the third and take the fractional part again. That’s the gray value we used to draw the noise.

**How does `dot()` turn those inputs into a single number?**

## Calculate the Dot Product with dot()

[Calculate the Dot Product with dot()](../../../slides/07-grainy-gradient/en/index.html#slide-4)

Let’s call the two vectors `a` and `b`. Look at the first column on the left. Multiply `a.x` by `b.x`. In the next column, multiply `a.y` by `b.y`. Do the same for the third column. Add the three numbers along the bottom and you have the dot product.

Click the background and let’s try it with some numbers.

In the first column, `0.5` times `0.5` gives us `0.25`. In the second, `0.4` times `0.25` gives us `0.1`. In the third, `0.6` times `0.25` gives us `0.15`. They add up to exactly `0.5`.

That little square on the right is a single pixel, magnified. Here we’re using the dot product directly as its gray value, so it’s a medium gray.

**If I drag `a.x` down to 0, will the pixel turn black?**

The first column drops to 0, but the other two still add up to `0.25`. The pixel is still a little bright. Drag the slider to 1 and the first column goes up to `0.5`. Add the other `0.25` and the pixel gets much lighter.

Now look back at `dot(p, p.yzx + 33.33)`. Here `a` is simply `p`. To get `b`, rearrange the components of `p` in the order `y`, `z`, `x`, then add `33.33` to each.

Inside `hash()`, we still have a little work to do. We add the dot product to each component of `p`, then use the last line to calculate the gray value.

## Add Grain to the Gradient

[Add Grain to the Gradient](../../../slides/07-grainy-gradient/en/index.html#slide-5)

Let’s put those two pieces of code together. First we calculate the gradient color, `color`, then the gray value of the noise, `gray`. Let’s try adding them.

There’s the grain. But look at the deep purple area in the top right. Parts of it are almost white now. **Why did the whole image get brighter?**

The smallest value of `gray` is 0. Even a black speck only adds 0, leaving the color underneath unchanged. Every other value adds light.

**How can we make some pixels lighter and others darker?**

Click the background. We’ve changed just one thing. We subtract `0.5` from `gray`.

If the gray value was `0.8`, we’re left with `0.3`, so the pixel gets lighter. If it was `0.2`, we get `-0.3`, so the pixel gets darker. At exactly `0.5`, the color underneath stays the same.

Look at the top right again. We can see the deep purple now, though the grain still looks a little heavy.

## Control Grain Strength

[Control Grain Strength](../../../slides/07-grainy-gradient/en/index.html#slide-6)

Let’s multiply everything inside the parentheses by a number called `strength`. We can adjust it with the slider below the image.

Drag it all the way to the left. Multiply by 0 and the grain disappears. Slowly move it to the right. At `0.1` you can just see the grain in that patch of coral. At `0.21` it looks much like the opening demo.

Take the pixel where we added `0.3`. With the strength at `0.1`, we’re adding just `0.03`. Drag the slider all the way to 1 and we’re back to what we saw on the previous slide.

As we move the slider back and forth, the grain stands out and fades away. **What should we change to make each speck bigger?**

## Control Grain Size

[Control Grain Size](../../../slides/07-grainy-gradient/en/index.html#slide-7)

Keep the strength on the right at `0.21`. Let’s move just the slider on the left.

Start at 1. Each pixel is a grain. Move it to 4 and the texture gets coarser. Let’s take it all the way to 32. Now you can see the little squares that make up the image.

**Remember how we figured out which cell a pixel belonged to last time?**

Here’s `floor()` again. Set the grain size back to 4 and look at `floor(gl_FragCoord.xy / grainSize)`.

Take the bottom row. The centers of the first four pixels have horizontal coordinates of `0.5`, `1.5`, `2.5` and `3.5`. Divide each by 4 and round down. All four give us 0. It’s only at the fifth pixel, when we divide `4.5` by 4 and round down, that we get 1.

The same goes for the vertical coordinate. All 16 pixels in the four rows and four columns at the bottom left have the same cell coordinates, `(0, 0)`.

On the next line we pass the cell coordinates, `cell`, to `hash()`. Those 16 pixels all share the same input, so **we adjust their brightness by exactly the same amount**. Together they look like one larger grain.

Keep the size at 4 and move the strength slider again. The squares stay the same size. What changes is how much lighter or darker each square looks than the gradient underneath.

Let’s go back to our opening question. **Why did the grain stay put when the light moved to the right?**

Moving the pointer changes the center of the gradient. We calculate the grain from the pixel’s position on the screen. The pixel is still in the same cell, so the coordinates we pass to `hash()` haven’t changed.

Last time we drew a circle in each cell. Today we changed the brightness of each cell just a little. Try making the grains bigger, then slowly lower the strength and see when the squares disappear from view.
