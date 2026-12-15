# Animation and Interaction

Shader for Designers · Lesson 05

[Open full slide deck](../../../slides/05-animation-and-interaction/en/index.html)

## The finished effect

[The finished effect](../../../slides/05-animation-and-interaction/en/index.html#slide-1)

Hi everyone! Today we’ll add animation and interaction to a shader. Last time we drew a circle with a gradient and a feathered edge. Now let’s make it move.

Look at the edge of the circle. It slowly grows and shrinks. When I move my mouse across the image, the circle follows. Two things are changing here. **The center follows the mouse, and the radius changes with time**. Let’s see how to make each one happen.

## Time and mouse position

[Time and mouse position](../../../slides/05-animation-and-interaction/en/index.html#slide-2)

An animation is drawn one frame at a time. At 60 frames per second, about 16.7 milliseconds pass between frames. Each tick that lights up on the left represents a new frame. If the shader knows the current time, it can draw each frame a little differently. Play those frames in sequence and you get motion.

Now look at the mouse input. The browser can track the pointer’s coordinates. As I move the mouse inside the square on the right, the numbers underneath change.

Our program already knows the time and the mouse position. **How do we get those values into the shader?**

## Uniforms share one value across a draw

[Uniforms share one value across a draw](../../../slides/05-animation-and-interaction/en/index.html#slide-3)

A `uniform` is an input the program passes to the shader. Our application code runs on the CPU and the shader runs on the GPU. The graphics API handles the transfer between them.

**Why call it “uniform”?** Take a value like `uTime`. **During a single draw, every fragment receives the same value**. There are also values called varyings that can differ between fragments. We’ll leave those for another time.

Click the empty area of the slide to start the clock. Watch the time readings for the different fragments. They change together. Before drawing each frame, the program updates `uTime` once, and every fragment reads that updated value. We can pass in the mouse position the same way.

## Using uniforms in the shader

[Using uniforms in the shader](../../../slides/05-animation-and-interaction/en/index.html#slide-4)

Let’s return to last lesson’s code. We fixed the center at `(0.5, 0.5)`, right in the middle of the image, and set the radius to 0.42. Those are the two things we’ll change. We can keep the gradient and feathering calculations as they are.

First, declare two uniforms outside `main`. Elapsed time is a single number, so `uTime` is a `float`. A mouse position has an x and a y coordinate, so `uMouse` is a `vec2`. These declarations tell the shader which values to expect from the program.

Now look at `center`. We replace the fixed coordinates with `uMouse`. For `radius`, we keep 0.42 as the base and add a small variation. The expression is `0.42 + 0.05 * sin(uTime)`. The 0.05 controls how far the radius can move from its base value.

Run the shader and move the mouse over the preview. The center follows. When I stop the mouse, the center stops too, but the radius keeps changing with time. That gives us the effect we wanted. Let’s take a closer look at how `sin()` produces that repeating motion.

## How sin() and cos() repeat

[How sin() and cos() repeat](../../../slides/05-animation-and-interaction/en/index.html#slide-5)

You might remember sine and cosine from school. **Both repeat every 2π, with peaks at 1 and troughs at −1**. We often use them in shaders when we want something to change in a repeating pattern.

In our example, adding the sine term makes the radius move back and forth between 0.37 and 0.47.

## Recap

[Recap](../../../slides/05-animation-and-interaction/en/index.html#slide-6)

Today we used uniforms to pass time and mouse coordinates from the program into the shader. By drawing with those changing values, we made the image move and respond to the pointer. We also revisited sine and cosine and how they’re used in shaders.

That’s it for today. If you enjoyed the lesson, please like, favorite, and leave a coin!
