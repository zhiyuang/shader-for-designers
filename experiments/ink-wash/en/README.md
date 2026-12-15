# I painted an ink landscape with code and brought it into five design apps

Hi, I’m Gavin. I wanted to try an experiment. **Could I take the same shader into five design apps and use it in the work designers already do every day?**

I had two things in mind.

1. I wanted to see where shaders could fit into a designer’s existing workflow. I didn’t want designers to have to set up a separate workflow just to use them. Figma and Paper Design have both been adding support for shaders, so I was curious to see how far I could take that idea.
2. I wanted to see if I could carry a shader from one design tool to another as a standalone asset, the way I would an SVG, and still have parameters I could adjust in each app.

I used vibe coding in the course [Playground](../../../lessons/playground/en/index.html?experiment=ink-wash) to make an ink wash painting called A River in Mist. The painting below is a GLSL shader running in real time in WebGL 2.

![A River in Mist](../original.webp)

Here’s how we brought A River in Mist into each of the five apps.

| App | [Figma](#figma) | [After Effects](#ae) | [Framer](#framer) | [Rive](#rive) | [Blender](#blender) |
| --- | --- | --- | --- | --- | --- |
| Tools | Figma MCP | DynamicFX and JSX | Framer integration | Rive CLI and Luau | Blender Python API |
| Method | WGSL shader fill | GLSL 450 in a plugin | Native GLSL shader | WGSL on a GPU Canvas | Scripted creation of native nodes |
| Location | Layer fill | Layer effect | Web page canvas | Artboard | Material node group |

## Figma

First we rewrote the GLSL for A River in Mist in WGSL. We used TypeScript to pass the time and the adjustable parameters to the shader on each frame. Then we used **Figma MCP** to upload it to my account as a Shader Fill.

Back in Figma, I selected a rectangle and chose “烟江孤舟 · Ink Wash” from the fills. The painting started moving. I could adjust seven sliders right there. Three controlled the ink density, animation speed, and how fast the mist drifted. The other four let me move the sun and the boat independently along the x and y axes.

## After Effects

In After Effects, we installed the [**DynamicFX**](https://github.com/JUNKDOGE-JOE/dynamicfx) plugin and rewrote the painting in GLSL 450 so the plugin could run it.

Then we ran a [JSX script](https://github.com/zhiyuang/shader-publish/blob/main/examples/ink-wash/ae/Test-InkWash.jsx) to create a composition and a solid layer, apply DynamicFX to the layer, and put the shader code into the plugin’s Source expression.

That let me control the animation from the After Effects timeline. I could even set keyframes for the ink density.

## Framer

We used the Framer integration to create a project called Shader Studio. Framer’s built-in Paint needs an image as input. In A River in Mist, the code draws the entire scene from scratch.

So we used Framer’s own `defineShader` function. We took the drawing logic we’d already tested in After Effects, turned it into a Framer shader, and put it on the homepage. When I selected the painting, I could adjust its parameters in the panel on the right.

## Rive

We installed the **Rive CLI** and created a 1080 × 1080 Rive project locally.

We rewrote the landscape shader in WGSL and saved it in `river.wgsl`. A Luau script created a GPU Canvas on the artboard. On each frame, the script passed the time and parameters to the shader, then displayed the result on the artboard.

To push the project to your account and open it in the Rive Editor, you’ll also need to sign in and authorize the CLI in your browser.

## Blender

Blender lets you write custom shaders in OSL. When I tried this in Cycles, GPU acceleration for OSL was only available through NVIDIA OptiX. On my Mac, that left me with CPU rendering.

I wanted to use my Mac’s GPU, so we took another approach. We used Python to turn the calculations in the shader into native Blender material nodes.

## What I learned

Three things stood out after trying all five apps.

1. **I’m least sure about the After Effects workflow.** We needed a third-party plugin, DynamicFX, to run the shader. Anyone I send the project to needs to install it too. Whether it keeps working after an After Effects update depends on how the plugin is maintained. I think I’d feel more confident relying on this workflow if Adobe offered a similar plugin of its own.
2. **The Blender version looked the least like the original.** To use my Mac’s GPU, we translated the calculations in the code into a graph of material nodes. Some of those calculations were hard to match to the available nodes. I suspect that extra translation step explains why we couldn’t quite reproduce A River in Mist.
3. **Web apps like Figma, Framer, and Rive had a head start.** I originally drew A River in Mist in the browser using GLSL. In Framer, we could keep using GLSL. Figma and Rive needed WGSL, but we could still describe how to draw the mountains and move the mist directly in shader code.

## shader-publish

I put the methods and scripts from this experiment into an AI skill called [shader-publish](https://github.com/zhiyuang/shader-publish). Now I can give my coding assistant a shader, tell it which app I want to use and which parameters I want to adjust, and ask it to handle the port.

![shader-publish supports Figma, Framer, Rive, Blender, and After Effects](../shader-publish.jpg)

### Install the skill

If you use Codex or Claude Code, open a terminal in your project directory, run the following command, and select your coding assistant when prompted.

```sh
npx skills add zhiyuang/shader-publish --skill shader-publish
```

### Try it with A River in Mist

I included the source code for A River in Mist in the skill, so there’s nothing else to download. Once you’ve installed the skill and connected and authorized Figma MCP in your coding assistant, try this prompt.

```text
Use shader-publish to port A River in Mist (ink-wash) to Figma.
Keep the ink density, animation speed, and positions of the sun and boat adjustable.
Upload it directly to my Figma account using Figma MCP.
```

To try this with your own work, replace A River in Mist in the prompt with the path to your shader file. Specify the app you want to use and which parameters you’d like to adjust.
