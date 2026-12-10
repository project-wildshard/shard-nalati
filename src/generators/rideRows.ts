// HOST-AUDIT HA17 (lane w2-nalati, switch `ride`): the old ride host's reins reads and ride rules, as the horse's mount
// fields (shard-format 0.110: `stride`, `roads`, `dismount`, `spook`) and the roads as `world/tags` links. The numbers are
// the ones the old host reads (`nativeRiding.json`'s stride, `ridingRules.json`'s riding program params,
// `headlessBoot.json`'s roads). `thrown` stays off: the old host's stampede never threw a rider on the server (engine
// journal 2026-12-10-ha17-mount-reins), so turning it on changes play and is Jake's call.
import boot from '../data/headlessBoot.json' with { type: 'json' };
import nativeRide from '../data/nativeRiding.json' with { type: 'json' };
import rules from '../data/ridingRules.json' with { type: 'json' };

/** The `world/tags` tag whose links are the roads the reins keep to. */
const ROAD = 'road';

/** The horse's mount fields beyond its gaits. */
export interface NalatiRideFields {
  readonly stride: { readonly trot: number; readonly gallop: number };
  readonly roads: string;
  readonly dismount: { readonly side: number; readonly thrown: number };
  readonly spook: { readonly signals: string[]; readonly near: number; readonly far: number; readonly long: number; readonly short: number;
    readonly bite: { readonly signal: string; readonly seconds: number } };
}

/** The old ride law's stride, roads and riding program rules, as mount fields. */
export function nalatiRideFields(): NalatiRideFields {
  const { gait } = nativeRide.pose, p = rules.params;
  return {
    stride: { trot: gait.trot, gallop: gait.gallop },
    roads: ROAD,
    dismount: { side: p.sideDismount, thrown: p.sideThrown },
    // the riding program's panic: a scare or a bolt of lightning by distance, a bite on the rider's own horse
    spook: { signals: ['scare', 'lightning'], near: p.boltNear, far: p.boltRange, long: p.boltLong, short: p.boltShort,
      bite: { signal: 'rider-bitten', seconds: p.bitePanic } },
  };
}

/** The `world/tags` section the roads ride on: each road line a chain of points joined by links tagged `road`. */
export function nalatiRoadTags(): { readonly tags: readonly { readonly id: string; readonly meaning: string }[];
  readonly points: readonly { readonly id: string; readonly at: readonly [number, number, number]; readonly tags: readonly string[] }[];
  readonly links: readonly { readonly from: string; readonly to: string; readonly tags: readonly string[] }[] } {
  const lines = boot.roads.map(line => line.map(([x = 0, z = 0]): readonly [number, number] => [x, z]));
  const id = (line: number, point: number): string => `road.${String(line)}.${String(point)}`;
  return {
    tags: [{ id: ROAD, meaning: 'a road a ridden horse keeps to' }],
    points: lines.flatMap((line, r) => line.map(([x, z], i) => ({ id: id(r, i), at: [x, 0, z] as const, tags: [ROAD] }))),
    links: lines.flatMap((line, r) => line.slice(1).map((_, i) => ({ from: id(r, i), to: id(r, i + 1), tags: [ROAD] }))),
  };
}
