# HOST-AUDIT HA17: taming poses from the look book (lane ha17-2)

With `mounts` the build writes no `sim/taming-poses.json`. The rows were
the horse skeletons made parent-relative plus the gait and stance, which
the engine (plan/ha17-2) now reads from the look book itself, as it does
for the patrol. The two are deep-equal on the built shard. Off is the
shipped build, byte for byte.
