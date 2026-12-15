# What Is a Shader?

Shader for Designers · Lesson 01

[Open full slide deck](../../../slides/01-what-is-a-shader/en/index.html)

## Shader for Designers

[Shader for Designers](../../../slides/01-what-is-a-shader/en/index.html#slide-course-title)

Hello everyone! This is a new series I’m calling Shader for Designers. **What gave me the idea?** Lately I’ve noticed shader features appearing in more of the tools we use, from Figma to website builders like Framer.

AI has taken off over the past few years, too. You can make striking visual effects with vibe coding, and many of those effects draw on shader techniques. That’s why I wanted to make this course for designers now. I hope understanding what goes into an effect gives you more control over the next thing you make.

## From an Image to the GPU Pipeline

[From an Image to the GPU Pipeline](../../../slides/01-what-is-a-shader/en/index.html#video-gpu-pipeline)

Let’s start with the word shader. The Chinese name roughly translates as “something that applies color.” Think about an image you see on a screen. It starts with the application’s code, goes through the GPU, and finally appears on the display.

Inside the GPU there’s a rendering pipeline. Vertex data goes to the vertex shader. Rasterization follows, and then the fragment shader runs before the image reaches the screen. Those two names, **vertex shader and fragment shader**, will keep coming up as we start writing shaders.

For now, here’s the picture to keep in mind. The GPU pipeline **takes a shape described with numbers and turns it into pixels on your screen**.

## Shaders in Design Software

[Shaders in Design Software](../../../slides/01-what-is-a-shader/en/index.html#video-software)

You’ve already encountered shaders in the design software you use. Think of the effects you can apply to an image in Figma. Photoshop has similar effects, and interactive design tools like TouchDesigner make extensive use of shaders.

Another big use is 3D. In tools like Unity, shaders define how the materials on the surfaces of 3D objects look. They also help create the virtual environments around those objects.

## Where Shaders Show Up

[Where Shaders Show Up](../../../slides/01-what-is-a-shader/en/index.html#video-use-cases)

**What sorts of effects can you make with a shader?** Wallpaper is one common example, especially animated wallpaper. You’ll see shaders on website homepages with striking visual effects, and in 2D and 3D scenes you can interact with on the page. Digital artists also use them to generate images.

## Why This Course Now?

[Why This Course Now?](../../../slides/01-what-is-a-shader/en/index.html#slide-course-rationale)

**Why offer this course now?** **What makes this a good time to learn about shaders?**

Over the past six months, I’ve noticed more and more applications adding custom shader support. We just saw some effects in Figma. Each built-in effect gives you a particular set of controls and a particular range of looks. With large language models and vibe coding, it’s getting easier for designers to make their own shader effects.

As these tools evolve, I think a little background in how shaders work will help both designers and engineers get more out of them.

## Custom Shaders in Four Design Tools

[Custom Shaders in Four Design Tools](../../../slides/01-what-is-a-shader/en/index.html#video-custom-shaders)

Let’s look at a few of those features. First up is Figma. You can use an agent to create a custom shader, or write the shader code yourself, and then apply it to a design.

Framer, which is used to design interactive websites, has also introduced custom shaders. Rive is a motion design tool that added shader support early on. **And have you heard of Paper?** It’s a newer design tool that supported custom shaders from the start.

As more tools open up this part of the design process, we get **a wider range of visual styles to explore**.

## About the Instructor

[About the Instructor](../../../slides/01-what-is-a-shader/en/index.html#slide-presenter)

A little about me. I’ve spent years developing software at large technology companies, working mostly on front-end and back-end systems. In my own work, I’m always looking for places where technology and design can meet.

## What Will We Cover?

[What Will We Cover?](../../../slides/01-what-is-a-shader/en/index.html#slide-course-overview)

We’ll start with shaders. We’ll combine shader programming and vibe coding to make visual effects, and I’ll explain how the effects work. If you’re a designer coming to programming for the first time, I hope this gives you ideas to try the next time you work with a coding assistant.

We’ll start with vertex and fragment shaders and use them to make images. Then we’ll add motion and try interactions driven by the mouse and keyboard.

## Ripples That Follow the Pointer

[Ripples That Follow the Pointer](../../../slides/01-what-is-a-shader/en/index.html#slide-ripple-demo)

Here you can see a ripple follow the mouse across the page. A shader is drawing that effect.

## Who Is This Course For?

[Who Is This Course For?](../../../slides/01-what-is-a-shader/en/index.html#slide-course-audience)

I have two groups of people in mind. The first is designers. More of the applications we use now support custom shaders, and learning to work with them gives us another way to get the effects we want.

The second is front-end and creative developers. You can take an effect you’ve made with a shader and put it in your own page or code, whether you’re building a website or a portfolio.

If there’s something about shaders you’d like to learn, leave a comment. I’ll keep those ideas in mind as I prepare the next lessons.
