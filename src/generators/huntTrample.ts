// HOST-AUDIT HA17 (lane ha17-8): the hunt's trample, the `riding.hunt` host's one per-body law the room runs, as a brain
// folded into the pasture module (`mounts` on). Each wildlife frame the engine (plan/ha17-8, huntTrample.ts) asks
// `huntTrample` with the trample row's numbers as observations and up to 8 bodies as candidates (pasture runs the group
// step, so it declares no batch; 8 a call keeps 4 channels a slot within its 32 outputs). A body presses the grass when it
// is of a trampling kind (it sends a radius), alive, at least the row's speed and within its range of the nearest player:
// its radius by its scale, its strength by its speed, its push along its heading. The math that rounds (sin, cos, hypot)
// is the sim's portable math (the engine's portableMath.ts, kokboriBrain.as's copy), so the doubles are the host's.

/** Bodies a call, each slot with its own 4 channels. */
export const HUNT_TRAMPLE_SLOTS = 8;

const MATH = [
  'function hypot(a:f64,b:f64):f64{',
  '  const sa=Math.abs(a),sb=Math.abs(b);',
  '  if(sa==Infinity||sb==Infinity)return Infinity;',
  '  if(isNaN(sa)||isNaN(sb))return NaN;',
  '  const max=Math.max(sa,sb);if(max==0)return 0;',
  '  const na=sa/max,nb=sb/max;return Math.sqrt(na*na+nb*nb)*max;}',
  'function kSin(x:f64,y:f64):f64{',
  '  const z=x*x,v=z*x;',
  '  const r=8.33333333332248946124e-03+z*(-1.98412698298579493134e-04+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10)));',
  '  return x-((z*(0.5*y-v*r)-y)-v*-1.66666666666666324348e-01);}',
  'function kCos(x:f64,y:f64):f64{',
  '  const z=x*x;',
  '  const r=z*(4.16666666666666019037e-02+z*(-1.38888888888741095749e-03+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09+z*-1.13596475577881948265e-11)))));',
  '  const hz=0.5*z,w=1-hz;',
  '  return w+(((1-w)-hz)+(z*r-x*y));}',
  'let redHi:f64=0,redLo:f64=0;',
  'function reduced(x:f64):i32{',
  '  const v=x*6.36619772367581382433e-01,c=Math.ceil(v),n=c-0.5<=v?c:c-1;',
  '  const r0=x-n*1.57079632673412561417e+00,w0=n*6.07710050650619224932e-11,y0=r0-w0;',
  '  if(Math.abs(n)<32){redHi=y0;redLo=(r0-y0)-w0;return i32(n);}',
  '  const w=n*6.07710050630396597660e-11,r=r0-w,w2=n*2.02226624879595063154e-21-((r0-r)-w),y=r-w2;',
  '  redHi=y;redLo=(r-y)-w2;return i32(n);}',
  'function sin(x:f64):f64{',
  '  if(!isFinite(x)||x==0||Math.abs(x)>=268435456)return Math.sin(x);',
  '  if(Math.abs(x)<=Math.PI/4)return kSin(x,0);',
  '  const q=((reduced(x)%4)+4)%4;',
  '  return q==0?kSin(redHi,redLo):q==1?kCos(redHi,redLo):q==2?-kSin(redHi,redLo):-kCos(redHi,redLo);}',
  'function cos(x:f64):f64{',
  '  if(!isFinite(x)||Math.abs(x)>=268435456)return Math.cos(x);',
  '  if(Math.abs(x)<=Math.PI/4)return kCos(x,0);',
  '  const q=((reduced(x)%4)+4)%4;',
  '  return q==0?kCos(redHi,redLo):q==1?-kSin(redHi,redLo):q==2?-kCos(redHi,redLo):kSin(redHi,redLo);}',
];

/** The brain's AS law, for the pasture module's sources (`behaviour/huntTrample.as`). */
export function huntTrampleSource(): string {
  const slot = (index: number): string => {
    const channel = (word: string): string => `Channel.huntTrample${String(index)}${word}`;
    return ` if(press(${String(index + 1)})){Do.channel(${channel('Radius')},tr);Do.channel(${channel('Strength')},ts);Do.channel(${channel('X')},tx);Do.channel(${channel('Z')},tz);}`;
  };
  return [
    "import { Signal, Field, Channel, Read, Do } from './generated/nalatiPastureWind';",
    "// HA17 (generated: huntTrample.ts): the hunt's trample, the riding.hunt host's per-body law, 8 bodies a call.",
    ...MATH,
    'let tr:f64=0,ts:f64=0,tx:f64=0,tz:f64=0;',
    '/** candidate `a` presses the grass: its radius, strength and push into tr, ts, tx, tz */',
    'function press(a:i32):bool{',
    ' if(!Read.present(a,Field.huntRadius)||Read.field(a,Field.huntAlive)!=1)return false;',
    ' const speed=Read.field(a,Field.huntSpeed);',
    ' if(speed<Read.field(0,Field.huntMinSpeed))return false;',
    ' const x=Read.field(a,Field.huntX),z=Read.field(a,Field.huntZ);',
    ' if(hypot(x-Read.field(a,Field.huntPlayerX),z-Read.field(a,Field.huntPlayerZ))>Read.field(0,Field.huntRange))return false;',
    ' const yaw=Read.field(a,Field.huntYaw);',
    ' tr=Read.field(a,Field.huntRadius)*Read.field(a,Field.huntScale);ts=Math.min(1,speed/Read.field(0,Field.huntFullSpeed));',
    ' tx=sin(yaw)*speed;tz=cos(yaw)*speed;',
    ' return true;}',
    '@inline export function isHuntTrample(signal:i32):bool{return signal==Signal.huntTrample;}',
    'export function huntTrampleEntry():void{',
    ...Array.from({ length: HUNT_TRAMPLE_SLOTS }, (_, index) => slot(index)),
    '}',
    '',
  ].join('\n');
}
