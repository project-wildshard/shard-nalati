import { nalatiNativeAssembly } from './nalati-native-assembly';
import * as v from 'valibot';
import type {SimHost} from '@wildshard/sdk/internal/engine/sim';
import type {PrepareHeadlessRuntime} from '@wildshard/sdk/headless/host/headlessRuntime';
import {ledgerPorts} from '@wildshard/sdk/internal/engine/game/plugin/simulation';
import {openArenaArrows,prepareOpenArena} from '@wildshard/sdk/internal/engine/game/boss/openArenaNative';
import {openArenaBrainOf,type NativeOpenArenaBrain} from '@wildshard/sdk/internal/engine/game/boss/openArenaBrain';
import type {ChapterRecords} from '@wildshard/sdk/internal/engine/game/quest/chapterRecords';
import {Vector3} from 'three';
import {actRoutes} from '@wildshard/sdk/internal/engine/sim/actRoutes';
import {TITAN_HOST,TITAN_REWARD} from '../../src/generators/stormTitanFight';
import {HEADLESS_ARENA} from '@wildshard/sdk/internal/engine/game/boss/headlessArenaViews';
import {prepareNalatiPatrol,nalatiPatrolOf,type NalatiPatrolExtras} from './nalati-patrol-native';
import {withNalatiCompanions} from './nalati-companions-native';
import {withNalatiWeapons} from './nalati-weapons-native';
import {fightFile} from '../../src/generators/haPorts';

/** HA18: the Titan as Nalati's pilots and fixtures read him, on either build. A `titan` build runs him as an encounter
 *  brain (`openArenaBrainOf`); the old open-arena fight left the engine at 0.1.151. The brain's side reads its memory
 *  columns by the old fight's names (the brain's memory is the fight's rows: `life.*`, `clocks.*`, `pose.*`,
 *  `rider.<i>.*`). `owner` is the arena's own owner, the same object while the arena stands. */
export interface NativeNalatiTitan {
  readonly owner:object;
  readonly boss:{readonly state:string;readonly attempts:number};
  readonly records:ChapterRecords;
  readonly storm:()=>boolean;
  /** The weather's state and the seconds left in it. */
  readonly weather:()=>{state:string;left:number};
  readonly locked:()=>boolean;
  readonly reward:()=>boolean;
  readonly rewardPrompt:()=>{position:Vector3;radius:number;label:string}|null;
  /** The live support riders' ids (the old fight's `support` rows, the brain's adds). */
  readonly support:()=>readonly string[];
  readonly fight:{
    readonly phase:number;readonly hp:number;readonly tied:boolean;readonly shielded:boolean;readonly heartOpen:boolean;readonly dead:boolean;
    readonly pose:Record<string,number>;
    readonly clocks:{readonly value:(key:string)=>number};
    readonly body:{readonly visible:boolean;readonly focusWorld:(out:Vector3)=>Vector3};
    readonly cairnSpot:()=>Vector3;
    /** The support riders' law states, by site. */
    readonly riders:()=>readonly {readonly mode:number;readonly t:number}[];
  };
}
const brainTitans=new WeakMap<NativeOpenArenaBrain,NativeNalatiTitan>();
function brainTitan(owner:NativeOpenArenaBrain,host:SimHost):NativeNalatiTitan{
  const known=brainTitans.get(owner);if(known!==undefined)return known;
  const c=(field:string):number=>owner.column(field),step=TITAN_HOST.script.fight.retainEvents.step,anchor=TITAN_HOST.arena.anchor;
  const titan:NativeNalatiTitan={owner,boss:owner.encounter.boss,records:owner.records,storm:owner.storm,locked:owner.encounter.locked,
    // the brain's owner keeps no weather of its own: the shard's weather step's (the same storm the old fight read)
    weather:()=>{const shardWeather=host.adapters.get('nalati.weather');if(shardWeather===undefined)throw new Error('The Titan lost its weather');const raw=shardWeather.snapshot();
      const {weather}=v.parse(v.object({storm:v.object({weather:v.object({state:v.string(),phaseT:v.number(),phaseLen:v.number()})})}),typeof raw==='string'?JSON.parse(raw):raw).storm;
      return {state:weather.state,left:weather.phaseLen-weather.phaseT};},reward:owner.reward,
    rewardPrompt:()=>{const at=owner.rewardPoint();return owner.reward()&&at!==null?{position:at,radius:2.6,label:TITAN_REWARD.prompt}:null;},
    support:()=>owner.encounter.fight.adds().filter(add=>add.alive).map(add=>add.entityId),
    fight:{get phase(){return c('life.phase');},get hp(){return c('life.hp');},get tied(){return c('life.tied')===1;},
      get shielded(){return c(`life.${step.shield}`)===1;},get heartOpen(){return c('life.open')===1;},get dead(){return c('life.hp')<=0;},
      get pose(){return Object.fromEntries(Object.keys(TITAN_HOST.pose).map(key=>[key,c(`pose.${key}`)]));},
      clocks:{value:key=>c(`clocks.${key}`)},
      body:{get visible(){return c('look.visible')===1;},focusWorld:out=>owner.focus(out)},
      cairnSpot:()=>new Vector3(anchor.x,host.groundHeightAt(anchor.x,anchor.z),anchor.z),
      riders:()=>TITAN_HOST.supportSites.map((_site,i)=>({mode:c(`rider.${String(i)}.mode`),t:c(`rider.${String(i)}.t`)}))}};
  brainTitans.set(owner,titan);return titan;
}
export function nalatiTitanOf(host:SimHost):NativeNalatiTitan|undefined{
  // engine 0.1.151 (470dccdbb): the old open-arena fight is gone; the Titan is the encounter brain alone
  const brain=openArenaBrainOf(host);return brain===undefined?undefined:brainTitan(brain,host);
}

export interface NalatiTitanPreparation extends NalatiPatrolExtras {
  /** A genuinely unopened Titan may lend input validation to the other
   * entered encounter, after every primary adapter has restored. */
  readonly closedInputOwner?:(host:SimHost)=>void;
}

/** The product's open arena on a tape's world. */
export async function prepareNalatiTitan(preparation:Parameters<PrepareHeadlessRuntime>[0],extras?:NalatiTitanPreparation):Promise<Awaited<ReturnType<PrepareHeadlessRuntime>>>{
  const assembly=v.parse(v.object({constants:v.object({nativePopulation:v.object({groups:v.string()})})}),await nalatiNativeAssembly());
  const arena=await prepareOpenArena(preparation.product,{id:'nalati.titan',fight:fightFile('combat/titan-fight.json'),geometry:fightFile('combat/titan-geometry.json'),view:'titan-view',
    groups:assembly.constants.nativePopulation.groups,input:{use:'nalati.titan.use',skip:'nalati.titan.skip'},target:'encounter:storm-titan:heart',grants:[]});
  const patrol:PrepareHeadlessRuntime=input=>prepareNalatiPatrol(input,arena.eliteDamage,arena.advance,arena.observeWeather,extras);
  const composed=withNalatiWeapons(withNalatiCompanions(async input=>{
    const base=await patrol(input);
    return {...base,install:(host,context)=>{
      // WASM-HOST H18: the product's sim reads go first; from engine v0.1.138 the resident installs them itself before
      // the plan (headlessRuntime's `first`), and 0.1.151 exports no reader for an older one.
      // Bind before base.install registers that same native weather clock.
      arena.cover(host);base.install(host,context);
      arena.install(host,{presentation:HEADLESS_ARENA,commands:context.commands,ledger:ledgerPorts(context.emit),restoring:context.restoring,closedInputOwner:extras?.closedInputOwner});
    }};
  }),(host,from,dir,distance,hit)=>nalatiPatrolOf(host)?.target(from,dir,distance,hit)??hit,openArenaArrows);
  return composed(preparation);
}

// The Titan's own runs (capture and replay) are a served world's: its fight's intro holds the riders in the arena (the
// cell world's act route). The old fight held them in every world; a brain fight holds them only where served.
export const prepareHeadlessRuntime:PrepareHeadlessRuntime=async preparation=>{
  const base=await prepareNalatiTitan(preparation);
  return {...base,install:(host,context)=>{actRoutes(host).introLocks=true;base.install(host,context);}};
};
