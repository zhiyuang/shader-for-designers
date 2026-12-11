"""Build both article pages from the lesson Markdown."""
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parents[1] / "tools"))
from lesson_page import build

for english in (False, True):
    build(root, english)
