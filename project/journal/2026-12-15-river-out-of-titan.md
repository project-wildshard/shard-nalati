# The river fix leaves the Titan's ship (lane f114)

Written by: Claude (agent), lane f114 (HOST-AUDIT).

plan/titan merged nal-fights-2 and elites-4 (8f32b11) for the coordinator's one-build ship: `titan`, `timed` and
`elites` on together. nal-fights-2's chain starts with the Kunes river fix (6d2dd18, 90d8408). That fix rewrites the
committed ground: terrain.bin, terrain.json and physics-ground.bin. Its own message says the hero and proof goldens
need a refresh at ship time. The refresh reaches further than that. The CI21 candidates pin the places and specimens
that bake from that lattice (test/fixtures/nalati-place-wires.json) and the query terrain's sampling file. With the
river in, 33 of 106 candidates fail ("Original native places binary differs", "query terrain differs") and the rest
of each chapter cascades from those.

nal-fights' notes already mark the river as its own ship, ahead of the Titan (`plan/nal-river` 22d8eac, on main's
4d0e866). So this branch reverts both commits, and the river ships from plan/nal-river with its own pins and goldens.
Nothing in the brains reads the new channel walls: the elite and patrol room compares run on the engine's pinned
product.
