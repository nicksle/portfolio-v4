# Rendered phone sets

`scene.py` models the phone and five sets in Blender (`pip install bpy pillow`), `full.sh` renders them, and `conv.py` writes the web images, the glass reflections and `corners.json` (where the screen sits in each picture). The page on the screen isn't in the render: `RenderTiles.tsx` bends a live 390 × 844 page onto it.

The scripts use absolute paths from the machine they were made on, so change `TEX`, `OUT` and `SRC` first.
