// WASM-HOST H18 (W18): the Storm Titan's pose as a sim read, the server's own: a stateless SCRIPT-ABI v2 project module
// the server runs at the fight's frame slot at 30 Hz (generators/simReads.ts), because the eased pose feeds the fight's
// next decisions. It is the pose half of titanView.as, whose ground rings stay a view. Its fields, sorted as the row
// declares them: dt; the tell snapshot's alpha, bend, bendRate, castL, raise, raiseRate and struck (source arena.life);
// the pose's bend, castL and raise (source arena.pose). Its channels, the cells the fight reads: the aim's alpha (1)
// and struck (2), then the eased bend (3), castL (4) and raise (5).
import * as core from './core';

export function ws_abi(): i32 { return 2; }
export function ws_io(): i32 { return 0; }
export function ws_init(lo: i32, hi: i32, fuel: i32): i32 { return fuel; }

function at(index: i32): f64 { return core.fieldPresent(index) ? core.field(index) : 0; }
function ease(current: f64, target: f64, rate: f64, dt: f64): f64 { return current + (target - current) * Math.min(1, dt * rate); }

export function ws_project(fuel: i32): i32 {
  core.beginState(); assert(core.beginBinding(0));
  const dt = at(0);
  core.pageOutput(1, at(1)); core.pageOutput(2, at(7));
  // the pose eases toward the tell's targets at its rates (castL at a fixed 4 / s)
  core.pageOutput(3, ease(at(8), at(2), at(3), dt));
  core.pageOutput(4, ease(at(9), at(4), 4, dt));
  core.pageOutput(5, ease(at(10), at(5), at(6), dt));
  core.endBinding(); return fuel;
}
