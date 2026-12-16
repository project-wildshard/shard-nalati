// GR6 (G783): the Storm Titan's combined fight programme and the shared pasture programme (wind, fire, pasture; the
// pack and herd group profiles join it), as the retired `nalati-storm-titan` job compiled them (behaviour/titan and
// pasture .generated.json, .wasm and witnesses): the build compiles them (stormTitanProgram.ts), tests call the same.
import { PACK_PROFILE } from './packGroup.ts';
import { groupBankWidthV2 } from '@wildshard/format/scriptGroupBankV2';
import herdRows from '../data/herdGroup.json' with { type: 'json' };
import { groupBankSourceV2 } from '@wildshard/sdk/as/groupBankV2';
import { groupStepSourceV2 } from '@wildshard/sdk/as/groupStepV2';
import { parseGroupStepV2 } from '@wildshard/format/scriptGroupStepV2';
import { titanWhirlGate } from './stormTitanFight.ts';
import { withoutKing } from './decisionSourceInventory.ts';

/** The shard file names the two selected ABI-2 modules ship under. */
export const NALATI_TITAN_MODULE = 'behaviour/nalati.titan.attack.v2.wasm', NALATI_PASTURE_MODULE = 'behaviour/nalati.pasture.wasm';
const fields = ['chainRadius','spearAim','spearLock','spearRadius','spearT','bend','raise','rewardDistance','respawnDistance','bodyX','bodyZ','fullHp','share','victoryT','immuneT','introBolt','spearMode','chainLeft','radius','land','dt','phase','mode','t','cd','x','z','px','pz','chain','aim','lock','stuck','ax','az','x0','z0','x1','z1','theta','hit','lane','flank','broke','index','cy','wx','wz','vx','vz','cx','cz','count','spread','burn','hp','chip','invuln','stun','fullDraw','fullDrawMul','amount','open','fighting','tied','mounted','storm','engaged','sealed','armed','victory','wall','ex','ey','ez','facing','inside','volume','corridor','sand','floor','y'];
const channels = ['chainRadius','chainAlpha','tell','ringRadius','ringAlpha','forkRadius','forkAlpha','bend','bendRate','raise','raiseRate','castL','struck','weapon','dome','yaw','shield','phase','invuln','fighting','victoryT','tied','sealed','immuneT','introBolt','flash','rise','kneel','active','land','spread','radius','left','mode','t','cd','x','z','strike','stuck','theta','hit','speed','turn','alpha','show','hurt','mask','burn','hp','open','broke','index','x0','z0','x1','z1','vx','vz','wall','arm','disarm','clear','label','enter','exit','slow'];
const signals = ['bossTell','bossSupport','bossPoint','bossReset','bossBegin','bossPhase','bossClamp','bossShield','bossSeal','bossTie','bossVictory','bossDamage','bossIntro','bossStep','arenaClocks','arenaSpear','arenaChain','fieldContact','spearResolve','phaseEntry','arenaState','tie','supportDamage','fieldClock','fieldIgnite','spear','rider','chain','chainLand','fire','ignite','couple','whirl','heart','boundary','kingDoor','fireContact','riderDamage'];
fields.push('capacity','every','elapsed',...Array.from({length:12},(_,i)=>[`trailX${i}`,`trailZ${i}`]).flat());
channels.push('count','elapsed',...Array.from({length:12},(_,i)=>[`trailX${i}`,`trailZ${i}`]).flat());
signals.push('arenaTrail','arenaTrailPick','zzArenaSchedules');
fields.push('zzMask','zzChainCd','zzChainLeft','zzChainT');
channels.push('zzChainCd','zzChainLeft','zzChainT','zzSpearActive','zzChainStrike','zzChainIndex');
signals.push('zzzArenaFrame');
fields.push('zzzLandSeconds','zzzLandRadius','zzzLandingCapacity',...Array.from({length:8},(_,i)=>['on','t','x','z'].map(key=>`zzzLanding${i}${key}`)).flat());
channels.push(...Array.from({length:8},(_,i)=>['on','t','x','z','strike','hurt'].map(key=>`zzzLanding${i}${key}`)).flat());
/** The module titan's row ships: the brain's with `titan` on (HA18, folded into titan's), else the attack program's. */
export const titanModuleV2 = programs => programs.brain?.v2 ?? programs.attack.v2;
const aliases = names =>Object.fromEntries(names.map(name => [name,name]));
const registry = names => new Map([...names].sort((a,b) => a < b ? -1 : a > b ? 1 : 0).map((name,index) => [name,index+1]));
const source = { id:'nalati.titan',abi:'2.0',side:'sim',module:`blobs/wasm/${'0'.repeat(64)}.wasm`,source:'behaviour/titan.as',
  binding:{shard:true},pages:1,onFail:'hold',on:['signal'],tick:null,stateVersion:1,state:[],params:{},
  reads:['field','random'],commands:['channel'],fields:aliases(fields),channels:aliases(channels),signals:aliases(signals) };

/** HA18 (lane titan-11): the King's door law (`kingDoor`, titanRules.as) for the pasture module. With `titan` on titan's
 *  module is the Titan's brain, so the King's room portal (`combat/room-entry.json` `program`) can no longer ask titan's
 *  projections; the same four lines answer it from the pasture module, over the pasture binding. `sine` is titan.as's. */
export const KING_DOOR_SOURCE = [
  "import { Signal, Field, Channel, Read, Do } from './generated/nalatiPastureWind';",
  '// HA18 (generated: stormTitanRows.mjs): the King\'s door, titanRules.as\'s kingDoor law over the pasture binding.',
  '@inline function f(id:i32):f64{return Read.field(0,id);}',
  '@inline function put(id:i32,value:f64):void{Do.channel(id,value);}',
  '@inline function sine(value:f64):f64 {',
  ' let x=value-Math.floor(value/(2*Math.PI))*(2*Math.PI);if(x>Math.PI)x-=2*Math.PI;',
  ' if(x>Math.PI/2)x=Math.PI-x;else if(x< -Math.PI/2)x=-Math.PI-x;',
  ' const z=x*x;return x*(1+z*(-1.0/6+z*(1.0/120+z*(-1.0/5040+z*(1.0/362880+z*(-1.0/39916800+z/6227020800))))));',
  '}',
  '@inline function cosine(value:f64):f64{return sine(value+Math.PI/2);}',
  '@inline export function isKingDoor(signal:i32):bool{return signal==Signal.kingDoor;}',
  '@inline export function kingDoor():void{',
  '    const dx=f(Field.px)-f(Field.ex),dz=f(Field.pz)-f(Field.ez),fx=-sine(f(Field.facing)),fz=-cosine(f(Field.facing)),lz=-(dx*fx+dz*fz),lx=dx*fz-dz*fx;',
  '    put(Channel.enter,lz>.8&&lz<3&&Math.abs(lx)<1.3&&Math.abs(f(Field.y)-f(Field.ey))<1.5?1:0);',
  '    put(Channel.exit,f(Field.volume)==0?1:f(Field.corridor)>f(Field.land)-.7&&f(Field.engaged)==0?2:0);',
  '    put(Channel.slow,f(Field.inside)>0&&f(Field.sand)>.12&&Math.abs(f(Field.floor)-(f(Field.cy)+f(Field.sand)))<.05?1:0);',
  '}',
  '',
].join('\n');
/** The pasture module's entry with the King's door: pastureProject.as with `kingDoor` answered first. */
export const KING_DOOR_PROJECT = [
  "import {onSignal as numericSignal} from './pastureWind';import {isKingDoor,kingDoor} from './kingDoor';import {herdGroupStep} from './herdGroup';import * as core from '../sdk/as/wsV2';import {init,tick,drive} from './pack';",
  ' export function onSignal(signal:i32,value:f64,source:i32):void{if(isKingDoor(signal))kingDoor();else numericSignal(signal,value,source);}',
  ' export function groupStep():void{if(core.parameter(2)==1){const s=i32(core.parameter(0));if(s==1)init();else if(s==2)tick();else if(s<19)drive(s-3,false);else drive(s-19,true);}else herdGroupStep();}',
  '',
].join('\n');

/** Compile both programmes (`compile`: the build's return-projection compiler) from the authored `behaviour/*.as` map;
 *  returns the titan rows (attack, fire, wind, rules, compiled) and both v2 modules' bytes (no ABI-1 witness, WASM-HOST H13).
 *  `door` (HA18, `titan` on): the pasture module also answers the King's door (`KING_DOOR_SOURCE`). */
/** HA17 (lane ha17-5, `mounts` on): the pasture module's entry when it also answers the environment brain
 *  (grassEnvironment.ts): its two signals first, then the King's door (`door`), then the module's own. */
function grassProject(door) {
  return [
    `import {onSignal as numericSignal} from './pastureWind';${door?"import {isKingDoor,kingDoor} from './kingDoor';":''}import {isGrass,grassEntry} from './grassEnvironment';import {herdGroupStep} from './herdGroup';import * as core from '../sdk/as/wsV2';import {init,tick,drive} from './pack';`,
    ` export function onSignal(signal:i32,value:f64,source:i32):void{if(isGrass(signal))grassEntry(signal);else ${door?'if(isKingDoor(signal))kingDoor();else ':''}numericSignal(signal,value,source);}`,
    ' export function groupStep():void{if(core.parameter(2)==1){const s=i32(core.parameter(0));if(s==1)init();else if(s==2)tick();else if(s<19)drive(s-3,false);else drive(s-19,true);}else herdGroupStep();}',
    '',
  ].join('\n');
}

export async function nalatiTitanRows(compile, everySource, { door = false, grass } = {}) {
  const authored = withoutKing(everySource);
  const row={...source,id:'nalati.titan-combined',source:'behaviour/titanCombined.as'};
  const dual=await compile(row,{fields:registry(fields),channels:registry(channels),signals:registry(signals)},authored,{asLineCeiling:3184,projectSource:'behaviour/titanCommands.as',outputCapacity:96,worldActions:true,additional:{fields:['zzzzIntroT',...Object.keys(titanWhirlGate(8).law.initial).sort()],signals:['zzzzDismount','zzzzIgnite','zzzzIntroClock','zzzzWhirlArm','zzzzWhirlGate'],channels:['zzzzIntroT','zzzzIntroTick',...Object.keys(titanWhirlGate(8).law.initial).sort()]}});
  const program=dual.program;
  const doorAuthored=door?new Map([...authored,['behaviour/kingDoor.as',KING_DOOR_SOURCE],['behaviour/pastureDoorProject.as',KING_DOOR_PROJECT]]):authored;
  // HA17 (`grass`, the environment brain's AS law): its file and the entry that answers it first
  const pastureAuthored=grass===undefined?doorAuthored:new Map([...doorAuthored,['behaviour/grassEnvironment.as',grass],['behaviour/pastureGrassProject.as',grassProject(door)]]);
  const project=grass!==undefined?'behaviour/pastureGrassProject.as':door?'behaviour/pastureDoorProject.as':'behaviour/pastureProject.as';
  const projectLines=grass!==undefined?grass.split('\n').length+grassProject(door).split('\n').length+(door?KING_DOOR_SOURCE.split('\n').length:0):door?KING_DOOR_SOURCE.split('\n').length+KING_DOOR_PROJECT.split('\n').length:0;
  const pastureText=[...['pastureWind','pasture','titanWind','titanFire'].map(name=>authored.get(`behaviour/${name}.as`)),...door?[KING_DOOR_SOURCE]:[],...grass===undefined?[]:[grass]].join('\n');
  const names=prefix=>[...new Set([...pastureText.matchAll(new RegExp(`${prefix}\\.([A-Za-z0-9_]+)`,'g'))].map(match=>match[1]))];
  const pf=names('Field'),pc=names('Channel'),ps=names('Signal');
  const pastureSource={...source,id:'nalati.pasture-wind',source:'behaviour/pastureWind.as',reads:['field','random','radial'],fields:aliases(pf),channels:aliases(pc),signals:aliases(ps)};
  // R10b: the shared pasture programme (wind, fire, pasture; the pack and herd group profiles join it) selected as ABI v2 with
  // no ABI-1 witness shipped (WASM-HOST H13, sdk 0.9.19)
  const herd=parseGroupStepV2(herdRows),groups=parseGroupStepV2({...herd,profiles:[PACK_PROFILE]});
  const pastureDual=await compile(pastureSource,{fields:registry(pf),channels:registry(pc),signals:registry(ps)},pastureAuthored,{asLineCeiling:3184+projectLines,projectSource:project,groups:{rows:groups,helpers:{'sdk/as/groupBankV2.herd.ts':groupBankSourceV2(0,herd.bank.length),'sdk/as/groupBankV2.pack.ts':groupBankSourceV2(0,PACK_PROFILE.bank.reduce((sum,field)=>sum+groupBankWidthV2(field),0)),'sdk/as/groupStepV2.pack.ts':groupStepSourceV2(PACK_PROFILE.columns.length,PACK_PROFILE.members),'sdk/as/groupStepV2.herd.ts':groupStepSourceV2(herd.columns.length,herd.members)}}});
  // The selected artifact stays binary; JSON retains only its descriptor.
  const pastureBytes=pastureDual.binary;
  const wind=pastureDual.program;
  const compiled={attack:{source:NALATI_TITAN_MODULE,bytes:dual.binary.length,hash:dual.candidate.artifact.hash},pasture:{source:NALATI_PASTURE_MODULE,bytes:pastureBytes.length,hash:pastureDual.candidate.artifact.hash}};
  const programs={attack:program,fire:wind,wind,rules:program,compiled};
  return { programs, titan: { wasm: dual.binary }, pasture: { wasm: pastureBytes } };
}
