import { nalatiNativeAssembly } from './nalati-native-assembly';
import * as v from 'valibot';
import type {SimHost} from '@wildshard/sdk/internal/engine/sim';
import type {PrepareHeadlessRuntime} from '@wildshard/sdk/headless/host/headlessRuntime';
import {ledgerPorts} from '@wildshard/sdk/internal/engine/game/plugin/simulation';
import {openArenaArrows,openArenaOf,prepareOpenArena,type NativeOpenArena} from '@wildshard/sdk/internal/engine/game/boss/openArenaNative';
import {HEADLESS_ARENA} from '@wildshard/sdk/internal/engine/game/boss/headlessArenaViews';
import {installSimReads,simReadRows,simReadsSection} from '@wildshard/engine/game/shardfile/simReads';
import {prepareNalatiPatrol,nalatiPatrolOf,type NalatiPatrolExtras} from './nalati-patrol-native';
import {withNalatiCompanions} from './nalati-companions-native';
import {withNalatiWeapons} from './nalati-weapons-native';

export type NativeNalatiTitan=NativeOpenArena;
export function nalatiTitanOf(host:SimHost):NativeNalatiTitan|undefined{return openArenaOf(host);}

export interface NalatiTitanPreparation extends NalatiPatrolExtras {
  /** A genuinely unopened Titan may lend input validation to the other
   * entered encounter, after every primary adapter has restored. */
  readonly closedInputOwner?:(host:SimHost)=>void;
}

/** The product's open arena on a tape's world. */
export async function prepareNalatiTitan(preparation:Parameters<PrepareHeadlessRuntime>[0],extras?:NalatiTitanPreparation):Promise<Awaited<ReturnType<PrepareHeadlessRuntime>>>{
  const assembly=v.parse(v.object({constants:v.object({nativePopulation:v.object({groups:v.string()})})}),await nalatiNativeAssembly());
  const arena=await prepareOpenArena(preparation.product,{id:'nalati.titan',fight:'combat/titan-fight.json',geometry:'combat/titan-geometry.json',view:'titan-view',
    groups:assembly.constants.nativePopulation.groups,input:{use:'nalati.titan.use',skip:'nalati.titan.skip'},target:'encounter:storm-titan:heart',grants:[]});
  const patrol:PrepareHeadlessRuntime=input=>prepareNalatiPatrol(input,arena.eliteDamage,arena.advance,arena.observeWeather,extras);
  const composed=withNalatiWeapons(withNalatiCompanions(async input=>{
    const base=await patrol(input);
    return {...base,install:(host,context)=>{
      // WASM-HOST H18: the product's sim reads go first, as the tick worker's resident installs them; the arena refuses a
      // frame slot no sim read covers (the server runs no view module). From engine v0.1.138 the resident installs them
      // itself before the plan (headlessRuntime's `first`), so only an older resident's are installed here.
      const reads=simReadsSection(undefined,input.product);
      if(!simReadRows(reads).some(row=>host.hasStep(`sim-read.${row.id}`)))installSimReads(host,reads);
      // Bind before base.install registers that same native weather clock.
      arena.cover(host);base.install(host,context);
      arena.install(host,{presentation:HEADLESS_ARENA,commands:context.commands,ledger:ledgerPorts(context.emit),restoring:context.restoring,closedInputOwner:extras?.closedInputOwner});
    }};
  }),(host,from,dir,distance,hit)=>nalatiPatrolOf(host)?.target(from,dir,distance,hit)??hit,openArenaArrows);
  return composed(preparation);
}

export const prepareHeadlessRuntime:PrepareHeadlessRuntime=preparation=>prepareNalatiTitan(preparation);
