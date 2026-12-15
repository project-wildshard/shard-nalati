# The Titan threshold journey reads either fight

Lane f114. db24e13 (titan on) went red on ring-2's `titan-journey`:
the prompt and the toasts are the brain's host half
(`nalati.titan.host`), not `nalati.titan`. The journey now reads them
from the host half when it stands, else from `nalati.titan`, so it
passes on both builds (run locally on a titan-off and a titan-on
build: 4,864 ticks each). `titan` stays off; this is one of the
readers to port before it goes on again.

Ring 2's `kurgan-journey` and `nalati-walk` pass on the titan-on build
as they are. `of24-weather` is in no workflow and fails on both builds
before the Titan (no `server/native-assembly.json`).
