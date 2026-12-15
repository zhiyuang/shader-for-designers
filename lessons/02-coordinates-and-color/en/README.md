# Coordinates and Color

Shader for Designers · Lesson 02

[Open full slide deck](../../../slides/02-coordinates-and-color/en/index.html)

## Coordinates and Color

[Coordinates and Color](../../../slides/02-coordinates-and-color/en/index.html#cover)

Hello everyone, and welcome to the second lesson of Shader for Designers. Today we’ll look at coordinates and color.

## The finished effect

[The finished effect](../../../slides/02-coordinates-and-color/en/index.html#slide-1)

First, let’s see what we’ll make. On the left is the screen we start with. By the end of the lesson, we’ll have drawn a color gradient across it.

## Shaders

[Shaders](../../../slides/02-coordinates-and-color/en/index.html#slide-2)

If you watched the last lesson, you might remember two stages of the rendering pipeline, the fragment shader and the vertex shader. Here’s a very simple example of each. **What do they draw together?** Try running the shader. The whole screen turns red.

In these lessons, we’ll spend most of our time in the fragment shader. I’d say about 99% of it. **Why so little time on vertex shaders?** In a 3D scene, we usually send data from a model into the shader. Each model has its own vertex data, which can include colors and surface normals. Our course focuses on graphic design, and we can make the effects we need in the fragment shader.

## Reading the shader code

[Reading the shader code](../../../slides/02-coordinates-and-color/en/index.html#slide-3)

Let’s see how this fragment shader runs. First there’s a function called `main`. If you’ve done some programming, you’ll know that many programs have an entry point. A shader works the same way. When you see `main`, you’ve found where the fragment shader starts.

On the second line, we see `vec4`. The letters “vec” stand for vector. We’ll see `vec2`, `vec3`, and `vec4` throughout the course. They’re vectors with two, three, and four components. Here we use a four-component vector for a color. `vec4(1.0, 0.0, 0.0, 1.0)` gives us the same red as the familiar `rgba(255, 0, 0, 1)`.

**What’s `outColor`?** It holds the color we want to give the current fragment. The equals sign assigns the red on the right to that fragment.

That brings us to a basic question. **What exactly is a fragment?** Look at the screen on the left. Each little square represents one pixel. For this example, imagine a fragment and its corresponding pixel occupying the same square. We’ll come back to the difference at the end of the lesson.

When the function assigns red to one fragment, one spot on the screen turns red. But the screen contains a lot of pixels. **What happens to the rest?** The GPU runs this code for many fragments at once. Each result goes to the corresponding position. Since every fragment gets the same red, the whole screen turns red.

## Coordinates

[Coordinates](../../../slides/02-coordinates-and-color/en/index.html#slide-4)

Now that we can draw a color, let’s look at the screen from the fragment shader’s point of view. The origin is at the bottom left. The x-axis runs horizontally and the y-axis vertically. Follow the bottom edge to the right and you reach `(width, 0)`. The top right is `(width, height)`, and the top left is `(0, height)`.

There’s a practical problem here. Everyone’s screen has a different width and height. We don’t want to write a special case for every screen size. So we usually start by **normalizing the coordinates to a range from 0 to 1**. Now the bottom right is `(1, 0)`, the top right is `(1, 1)`, and the top left is `(0, 1)`. We can do the rest of our work in that range.

**How do we convert the coordinates?** Add one line, `vec2 uv = gl_FragCoord.xy / uResolution;`. This is a division. The numerator, `gl_FragCoord.xy`, is the current fragment’s position before normalization. The denominator, `uResolution`, is the resolution of the canvas. We **divide x by the width and y by the height** to get a two-component vector called `uv`. Since the original coordinates stay within the bounds of the canvas, neither result exceeds 1.

Now let’s give different fragments different colors. I’ll use the two coordinates for the first two color components and leave the third at 0. At the bottom left, the coordinates are `(0, 0)`. Red and green are both 0, and blue is 0, so we get black. At the bottom right, `(1, 0)` gives us red. At the top right, `(1, 1)` gives us yellow. At the top left, `(0, 1)` gives us green.

**What happens when we draw all the fragments?** Click through to the last step and look at `outColor = vec4(uv.x, uv.y, 0.0, 1.0);`. The first color component is the horizontal coordinate, `uv.x`, and the second is the vertical coordinate, `uv.y`. The four corners keep the colors we just worked out. There are many pixels between them, and the values change only a little at each one. That gives us a smooth gradient.

Try changing the values and running the shader, just as I do in the video. Fix green at 0 and blue at 1, then let red vary with x. The color goes from blue on the left to magenta on the right. Now fix red at 0, let green vary with y, and keep blue at 1. The gradient changes direction, going from blue at the bottom to cyan at the top.

That’s the effect we set out to make. In just four lines of fragment shader code, we’ve seen how to represent coordinates, normalize them, and assign a color to each fragment.

## Recap and questions

[Recap and questions](../../../slides/02-coordinates-and-color/en/index.html#slide-5)

Let’s come back to two questions. First, **how are fragments and pixels related?** A fragment and its corresponding pixel occupy the same cell on the canvas. **So why do we call this a fragment shader instead of a pixel shader?**

A fragment is an intermediate result during rendering. In our simple example, we gave a fragment a color and immediately saw that color at its pixel. In a more complex scene, **several fragments can land at the same pixel**. The rendering pipeline still has to decide which fragments survive and whether to blend their colors. Only then do we get the final pixel color. For now, remember that the positions can match even though the fragment is an intermediate result.

The last question is one I want to address early in the course. **Will there be a lot of coding?** If you haven’t programmed before, seeing code can make the learning curve look steep. Whenever we meet a new method or function, I’ll show it on screen and explain in everyday terms what it does, when it’s useful, and what changes in the image when you adjust a parameter.

I think that matters in the age of vibe coding. Sometimes you don’t have to write the code by hand. If you know what it does and how to adjust it, you can give a language model more specific directions and get closer to the effect you want. Later in the course, we’ll try asking a model to change shader code and build an effect together. So don’t worry too much about the programming.

If you’re enjoying the course, a like, a favorite, and a coin on Bilibili really help keep it going. Thank you!
