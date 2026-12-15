# Drawing a Circle

Shader for Designers · Lesson 03

[Open full slide deck](../../../slides/03-draw-a-circle/en/index.html)

## Drawing a circle

[Drawing a circle](../../../slides/03-draw-a-circle/en/index.html#slide-0)

Hi everyone! In this lesson, let’s draw a circle in a shader.

## Why draw a circle?

[Why draw a circle?](../../../slides/03-draw-a-circle/en/index.html#slide-1)

**Why start with a circle?** It’s one of the basic shapes we can draw in a shader, and we can build quite a few effects from it.

Drawing one also gives us a chance to try a few functions and techniques we’ll use for more complex effects later. Look at the radial gradient on the slide. It combines the circle we’ll draw today with the feathered edge we’ll make next time.

## Getting started

[Getting started](../../../slides/03-draw-a-circle/en/index.html#slide-2)

Let’s start with the code we already have. Last time we looked at normalized coordinates. We’ll keep using `uv` for those coordinates. Right now the whole screen is filled with the color we called `plum`. We’ll draw our circle on top of that.

## Defining the circle

[Defining the circle](../../../slides/03-draw-a-circle/en/index.html#slide-3)

**Where should the center be, and how big should the radius be?** Those are the first two things we need to decide.

Let’s put the center in the middle of the screen, at `(0.5, 0.5)`, and set the radius to 0.25. In normalized coordinates, the width and height of our square are both 1. So 0.25 is a quarter of the way across.

**Once we know the center and radius, how do we find the distance from any point on the screen to the center?**

## Measuring distance with length()

[Measuring distance with length()](../../../slides/03-draw-a-circle/en/index.html#slide-4)

Think back to the coordinates we use in a shader. Each position has an x and a y. If you **subtract the coordinates of one point from those of another, you get a vector between the points**. A vector has a length and a direction, and here we describe it with two components. For our distance, we want a single number. The shader gives us a built-in function called `length()` to calculate it.

Pass a vector to `length()` and it gives you that vector’s length. For our circle, the vector is `uv - center`. Here `uv` is the current pixel’s position and `center` is the center of the circle. Calling `length(uv - center)` gives us `d`, the distance between them.

## From the pixel to the center

[From the pixel to the center](../../../slides/03-draw-a-circle/en/index.html#slide-5)

Once we have the distance, the next step is simple. For each point on the screen, we check how far it is from the center. If it’s less than 0.25 away, we give it an orange color. Otherwise, we use the background color.

We can write that directly as an `if` statement. **If the distance is less than the radius**, set `outColor` to our orange color and return immediately. If the condition is false, the code continues and gives the fragment our original background color. Run the shader and take a look. We’ve drawn a circle.

**Is there another way to do this?** A shader has plenty of built-in functions. We’ve already met `length()`. Let’s see how a couple of other functions can give us the same result.

## Drawing a circle with step() and mix()

[Drawing a circle with step() and mix()](../../../slides/03-draw-a-circle/en/index.html#slide-6)

This time we’ll use two built-in functions, `step()` and `mix()`. Look at the two highlighted lines. That’s all it takes to get the effect we just made. **What are those functions doing?** They come up a lot in shader programming, so let’s look at each one.

## Inside or outside with step()

[Inside or outside with step()](../../../slides/03-draw-a-circle/en/index.html#slide-7)

First up is `step(edge, x)`. It takes two values, `edge` and `x`. Look at the graph on the left. When `x` is below `edge`, the output is 0. When `x` reaches or passes `edge`, the output is 1. You can think of it like the condition in an `if` statement. A condition gives us true or false, while `step()` gives us the number 0 or 1.

**Why are those numbers useful?** We can use them directly in the calculations that follow. In a moment, we’ll pass them to `mix()`.

Let’s see what `step()` produces on the screen. For `edge` we pass `radius`, the radius of our circle. For `x` we pass `d`, the distance from the current fragment to the center. If that distance is less than the radius we get 0. At the radius and beyond, we get 1.

Look at the mask on the left. For every fragment inside the circle, `mask` is 0. Outside the circle, it’s 1. **How can we use this mask of zeros and ones to mix our colors?**

## Coloring the circle with mix()

[Coloring the circle with mix()](../../../slides/03-draw-a-circle/en/index.html#slide-8)

Let’s look at `mix(a, b, t)`. It takes three inputs. Here `a` and `b` are colors, and we let `t` range from 0 to 1. The function blends the two colors according to `t`. In the formula on the slide, we multiply color `a` by its weight, `1 - t`, then add color `b` multiplied by its weight, `t`.

Try the example on the left. Our first color, `a`, is coral. The second, `b`, is plum, a deep purple. **What happens to the color as we move the slider?**

Drag it all the way to the left. When `t` is 0, the output is coral, the value of `a`. Now drag it all the way to the right. At 1, the output is plum, the value of `b`.

As `t` increases from 0 to 1, the color gradually changes from coral to plum. Every position in between blends the two in a different proportion.

**What happens if we use the mask we just calculated with `step()` as our `t`?** Inside the circle that mask is 0, and outside it’s 1.

The first color we pass to `mix()` is coral and the second is plum. Inside the circle, 0 selects coral, our orange-pink color. Outside the circle, 1 selects plum. Now we have a solid disk on a deep purple background.

## Playground

[Playground](../../../slides/03-draw-a-circle/en/index.html#slide-9)

Let’s go back through the shader from the top. First we set the center to `(0.5, 0.5)` and the radius to 0.25. Then we use `length()` to calculate the distance from the current fragment to the center.

Once we have `d`, we define the background and circle colors. We use `step()` to get the circle mask, then `mix()` to choose between the colors. The inside is coral and the outside is plum. Our calculated color has three components. Add an alpha of 1 and assign the result to `outColor`. That gives us the filled circle.

Let’s change the code and see what happens. Try changing the center’s x coordinate to 0.2. That’s less than the radius, so part of the circle extends past the left edge. Now change the radius to 0.2 as well. The circle just touches the edge of the screen.

Move the center up a little and the circle moves up with it. We can move it to the right too. Try changing the mask calculation next. **Invert the mask and the circle and background swap colors**.

## Recap

[Recap](../../../slides/03-draw-a-circle/en/index.html#slide-10)

We used three built-in functions today. `length()` measures a vector’s length. `step()` compares a value with a threshold and returns 0 or 1. And `mix()` blends two colors according to a value between 0 and 1.

That’s it for this lesson. Next time we’ll try gradients and feathered edges to give the image more depth. Thanks for watching!
