# Grainy Gradient

Shader for Designers · Lesson 07

[Open full slide deck](../../../slides/07-grainy-gradient/en/index.html)

## Final Result

[Final Result](../../../slides/07-grainy-gradient/en/index.html#slide-1)

Hello, everyone. Today we’ll look at how to make a grainy gradient in a shader.

You can see that we’ve taken the radial gradient we made earlier and added a little noise across the whole image. That grain gives it more texture.

**How did we get this effect?**

## Draw a Three-Color Radial Gradient

[Draw a Three-Color Radial Gradient](../../../slides/07-grainy-gradient/en/index.html#slide-2)

Let’s start with a quick review. **How did we make the radial gradient?**

We subtracted the coordinates of the center from the coordinates of the current fragment, then used `length(uv - center)` to find the distance between them. We used that distance with `smoothstep()` to create two transitions, one on the inside and one on the outside.

The inner gradient goes from golden yellow to orange. The outer one goes from orange to deep purple. Mix those colors together and we get the result you see here.

**How can we add some grain to this image?**

## Give Each Pixel a Random Value

[Give Each Pixel a Random Value](../../../slides/07-grainy-gradient/en/index.html#slide-3)

What we’re doing is adding lots of random black and white dots to the screen. **How do we generate random values that make the image look irregular, with no obvious pattern?**

We’re going to use a hash function. There are many ways to write one, and quite a few are common in shader programming. We’ve picked one of those here.

We can put the details aside for a moment. This function uses `fract()` twice and `dot()` once. Let’s look at the result first. The noise on the screen looks random and scattered. There’s no obvious pattern, which is just what we want.

We pass **the coordinates of the current fragment**, `gl_FragCoord.xy`, to `hash()`. It returns a number between 0 and 1. We use that number to build an RGB color, and that gives us the random dots you see here.

We can leave the specific numbers in this hash function for now. There are plenty of implementations to refer to. Let’s take a closer look at one function in there. **What does `dot()` mean?**

## Calculate the Dot Product with dot()

[Calculate the Dot Product with dot()](../../../slides/07-grainy-gradient/en/index.html#slide-4)

`dot()` takes two vectors and returns a single number. It **multiplies the matching components and adds the results together**. In vector math, we call this the dot product.

Look at the diagram on the left. Multiply the two `x` components together, then the two `y` components and the two `z` components. Add those three products together and you get the value returned by `dot(a, b)`.

Here’s a small example. **If I change the `x` component of the first vector, what happens to the color of the output pixel?**

Watch what happens as I adjust `a.x`. As the dot product gets smaller, the pixel gets closer to black. When I turn it back up, the pixel gets closer to white.

OK, that’s a quick introduction to `dot()`.

## Add Grain to the Gradient

[Add Grain to the Gradient](../../../slides/07-grainy-gradient/en/index.html#slide-5)

**How do we add the grain to our original image?**

All we have to do is call `hash()` with the current fragment’s coordinates and add the result to the color we already have for that fragment. That’s what `color += gray;` does.

But look at the image on the left. The grain is so bright and strong that it’s starting to drown out the original colors. Let’s bring the gray value down a little.

Once we subtract `0.5`, the image looks more balanced. We can see the original gradient underneath again.

We can also introduce a few variables here to give ourselves more control as we adjust the image.

## Control Grain Strength

[Control Grain Strength](../../../slides/07-grainy-gradient/en/index.html#slide-6)

Let’s add a `uniform` variable called `strength` and control it with a slider. We multiply the noise value from the previous slide by the value we pass in, giving us `(gray - 0.5) * strength`.

Here we’re multiplying by `0.21`. See how the grain recedes into the background.

Let’s turn up the strength. Now it feels like grain is covering the whole screen. Let’s bring it back down. **When the strength reaches 0, the grain disappears.**

At just over `0.2`, where we started, the grain looks about right. The image feels more balanced.

We can adjust the size of the grain as well as its strength.

## Control Grain Size

[Control Grain Size](../../../slides/07-grainy-gradient/en/index.html#slide-7)

**Do you remember the `floor()` function from last time?**

We can use `floor()` to divide the whole image into lots of little blocks. We’ll use `grainSize` for the size of each block and give it a slider too.

Now that we have blocks, we can hash each one. **What does that mean?**

Before, we generated a random noise value for each fragment, or each pixel. Now we pass the block coordinates, `cell`, to `hash()`. **Every fragment in the same block gets the same noise value.**

Let’s see what that looks like. I’ll turn up the grain size a little. Now it’s easy to see. The noise value is the same across each of those big squares, so the whole image starts to look like a mosaic.

Let’s bring it back down. At 1, each fragment gets its own noise value again. When we set it to 4 earlier, each block was four pixels across and four pixels tall. All 16 pixels share one noise value.

Now that we can adjust both the size and the strength of the grain, we can fine-tune the image a little at a time.

Look at how close we are to the effect we started with. We’ve added grain to the original gradient, and there’s our grainy gradient.

OK, that’s it for today. Thanks, everyone.
