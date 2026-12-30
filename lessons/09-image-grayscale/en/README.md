# Converting an Image to Grayscale

Shader for Designers · Lesson 09

[Open full slide deck](../../../slides/09-image-grayscale/en/dist/index.html)

## Converting an Image to Grayscale

[Converting an Image to Grayscale](../../../slides/09-image-grayscale/en/dist/index.html#slide-1)

Hello, everyone. In the last few lessons, we focused on drawing simple shapes like circles in a shader. Then we made some gradients and added grain.

Today we’re switching to a new topic. We’ll read an image in a shader and change its pixels. Here’s the effect we want. We’ll pass the original image on the left into the shader and get the grayscale image on the right.

## Images Are Made of Pixels

[Images Are Made of Pixels](../../../slides/09-image-grayscale/en/dist/index.html#slide-2)

We all know an image is made of pixels. They’re individual little squares, and if we zoom in, we can see them.

The little box on the left covers 81 × 81 pixels. Zoom in and you can start to see the individual squares. Zoom in a little further and look at just 9 × 9 pixels, and it’s even clearer.

Every pixel in the image has its own color. The three RGB components here are 206, 126, and 75.

There’s one term I want to clarify. In everyday conversation we just call an image an image. When we’re working with shaders, **we call the image we pass into the shader a texture**. You’ll hear me use that word a lot from here on.

## Finding Colors with UV Coordinates

[Finding Colors with UV Coordinates](../../../slides/09-image-grayscale/en/dist/index.html#slide-3)

**Once we’ve passed an image to the shader, how do we get the color at a particular spot?**

You might remember the coordinates we used in earlier lessons. The horizontal and vertical coordinates correspond to pixels on the screen or in the viewport. For a 1960 × 1080 viewport, the X axis goes from 0 to 1960 and the Y axis goes from 0 to 1080.

**What did we do with those coordinates before?** Each time we used them in a shader, we normalized them so that both coordinates ran from 0 to 1.

When we work with images in WebGL or WebGPU, we usually use coordinates that already run from 0 to 1. We call these texture coordinates UV, with U for the horizontal axis and V for the vertical axis. That helps us distinguish them from the X and Y coordinates of the viewport.

**Texture coordinates describe a position in the image we passed in.** X and Y refer to the viewport where we render the result. That’s why we use UV for the texture.

The range from 0 to 1 is just like the viewport coordinates we normalized earlier. Here the origin is at the bottom left of the image. Move right and U increases. Move up and V increases.

We can use UV coordinates to find the color at any point in the image. For example, at `(0.5, 0.5)` we get the color right at the center.

Watch what happens as I move the cursor around. The UV coordinates change, and so does the pixel value we read from the texture. In other words, the color we get changes too.

## Passing an Image to a Shader

[Passing an Image to a Shader](../../../slides/09-image-grayscale/en/dist/index.html#slide-4)

**How do we do this in the shader?** We’ll use a new `uniform` variable. If you remember, a `uniform` is a value we pass into the shader from outside. So far we’ve mostly passed in vectors or numbers, like the mouse coordinates or the time `t`.

This time we have a special type called `sampler2D`. It lets us work with an image. I’ve named it `uTexture`, but you can choose the name yourself. With `uniform sampler2D uTexture`, we can access the image in the shader.

Let’s start with fixed UV coordinates, `vec2(0.5, 0.5)`. That means I want the color right at the center of the image.

Now we’ll call a new built-in function, `texture()`. We pass it two things, the `uTexture` we supplied as a `uniform` and the UV coordinates.

**What does this function do?** It finds the position in the texture that corresponds to those UV coordinates and reads the color there.

Notice the `.rgb` at the end of `texture(uTexture, uv).rgb`. It picks out the red, green, and blue channels of that pixel. We assign those values to `color` and draw that color on the screen. That’s what you see on the left. The color at the center of the tiger image fills the entire viewport.

The function to remember here is `texture()`. It gives us the color at a particular position in a texture.

Let’s take this a step further. Instead of a fixed value for `uv`, we’ll use the normalized screen coordinates, `gl_FragCoord.xy / uResolution`. Just as we did before, we normalize both axes so the screen coordinates run from 0 to 1.

When we use those values to read colors from the texture, **each position in the viewport maps to the corresponding position in the texture**. Now we see the whole image on the screen.

This example is a little special. The texture happens to be square, and so is our viewport. That’s why the image comes out with its original proportions. If the texture and viewport have different aspect ratios, the image can look distorted.

## How Do We Turn Color into Gray?

[How Do We Turn Color into Gray?](../../../slides/09-image-grayscale/en/dist/index.html#slide-5)

Now that we can reproduce the colors of the original image, let’s see how to turn it into grayscale.

Here’s the original color. A simple way to get a shade of gray is to add the three RGB channel values and divide by 3. We can then use that gray for the current fragment.

In the code, `(rgb.r + rgb.g + rgb.b) / 3.0` gives us a floating-point value called `gray`. Then we use `vec3(gray)` to **give all three RGB channels the same gray value**. When we output the result for each fragment, we get the grayscale image on the left.

Let’s compare them. The grayscale version is on the right and the original is on the left.

## Each Channel’s Contribution

[Each Channel’s Contribution](../../../slides/09-image-grayscale/en/dist/index.html#slide-6)

We can also take a weighted average by giving each channel a different weight.

Here I’ve multiplied red by about 0.21, green by about 0.71, and blue by about 0.07. The exact weights in the code are `vec3(0.2126, 0.7152, 0.0722)`, which add up to 1. This gives us another shade of gray that looks slightly different from the one we got before.

We can simplify that calculation with a function we’ve seen before, `dot()`. It computes a dot product. We take the three weights as a vector called `weights` and take its dot product with the RGB vector. The expression `dot(rgb, weights)` gives us the same gray value.

Let’s compare the two methods. The simple average is on the left and the weighted average is on the right. The right side looks a little darker. Look at **the fur on the tiger’s head. It’s noticeably darker on the right**.

Today we learned how to read an image in a shader and make a few simple changes. We’ll work with images a lot because image effects are a big part of what shaders do. For example, we can create many of the effects you see in Photoshop with shaders.

That’s the overall process. We’ll build on it to try more image effects in the next lessons. Thanks for following along.
