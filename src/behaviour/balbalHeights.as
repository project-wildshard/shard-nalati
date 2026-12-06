// WASM-HOST H18 (W18): a balbal's height as a sim read, the server's own: a stateless SCRIPT-ABI v2 project module the
// server runs per balbal at 10 Hz (generators/simReads.ts), writing the body's yOffset. It is the height half of
// creatureViews.as, whose crack glow (and the page's own copy of the height) stays a view. Its fields, sorted as the row
// declares them: alive, carry:dead, dt, ground, mem:field, mem:floorY, mem:rise, scale. Its channels: carry:dead (1), the
// time this body has lain dead, which the server keeps per body and resets when the actor changes; yOffset (2).
// A risen balbal (field 1) climbs out of the ground as its rise goes 0 to 1; one on a floor stands on it; a dead one
// sinks 1.1 m a second after 0.9 s.
import * as core from './core';

export function ws_abi(): i32 { return 2; }
export function ws_io(): i32 { return 0; }
export function ws_init(lo: i32, hi: i32, fuel: i32): i32 { return fuel; }

function smooth01(x: f64): f64 { if (x <= 0) return 0; if (x >= 1) return 1; return x * x * (3 - 2 * x); }
function or(index: i32, otherwise: f64): f64 { return core.fieldPresent(index) ? core.field(index) : otherwise; }

export function ws_project(fuel: i32): i32 {
  core.beginState(); assert(core.beginBinding(0));
  const alive = or(0, 1) > 0.5, dt = or(2, 0), ground = or(3, 0), field = or(4, 0), rise = or(6, 1), scale = or(7, 1);
  const dead: f64 = alive ? 0 : or(1, 0) + dt;
  const sink = Math.max(0, dead - 0.9) * 1.1;
  const lift: f64 = field == 1 ? -(1 - smooth01(rise)) * 2.5 * scale : core.fieldPresent(5) ? core.field(5) - ground : 0;
  core.pageOutput(1, dead); core.pageOutput(2, lift - sink);
  core.endBinding(); return fuel;
}
