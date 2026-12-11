Lessons 01–05 each use a web-only subset of [LXGW WenKai Regular](https://github.com/lxgw/LxgwWenKai), distributed with the upstream OFL.txt. Each file covers its lesson’s narration plus printable ASCII.

When the lesson text changes, regenerate the subset from the project root with FontTools and an upstream Regular TTF stored outside this project.

```sh
python3 -m fontTools.subset /path/to/LXGWWenKai-Regular.ttf \
  --text-file=lessons/01-what-is-a-shader/README.md --unicodes=U+0020-007E \
  --flavor=woff --name-IDs='*' --output-file=assets/fonts/lxgw-wenkai/lesson-01.woff
```

For Lesson 02, use `lessons/02-coordinates-and-color/README.md` and output `assets/fonts/lxgw-wenkai/lesson-02.woff`.

For Lesson 03, use `lessons/03-draw-a-circle/README.md` and output `assets/fonts/lxgw-wenkai/lesson-03.woff`.

For Lesson 04, use `lessons/04-radial-gradients-and-feathering/README.md` and output `assets/fonts/lxgw-wenkai/lesson-04.woff`.

For Lesson 05, use `lessons/05-animation-and-interaction/README.md` and output `assets/fonts/lxgw-wenkai/lesson-05.woff`.
