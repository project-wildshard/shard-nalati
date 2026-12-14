import type {NativeEliteBindings} from '@wildshard/sdk/internal/engine/ai/eliteRoster';
import type {SimHost} from '@wildshard/sdk/internal/engine/sim';
import type {HeadlessRuntimeInstallation} from '@wildshard/sdk/headless/host/headlessRuntime';
import type {ChapterRecords as NalatiChapterRecords} from '@wildshard/sdk/internal/engine/game/quest/chapterRecords';
import type {NalatiKingData} from './nalati-king-data';
import type {KingObservation} from './nalati-king-continuation';

/** HOST-AUDIT HA18 (lane f114): the King's old room fight this host composed (its sand, seal, phased brain and pose) went
 *  from the engine (7c27d7e84, v0.1.147), and every served Nalati head runs the King as his encounter brain. The CI21
 *  King stages that entered this host are retired: entering it refuses by name. Chapter one's closed King loan stays. */
interface NativeKingOwner {
  readonly update:(dt:number)=>void;readonly observe:()=>KingObservation;
  readonly snapshot:()=>unknown;readonly restore:(input:unknown)=>void;readonly physicsRestored:()=>void;
  readonly checkInputs:()=>void;
}
export function nativeKingOf(_host:SimHost):Pick<NativeKingOwner,'observe'>|undefined{return undefined;}
export function installNativeKing(_host:SimHost,_context:Pick<HeadlessRuntimeInstallation,'commands'|'emit'|'restoring'>,
  _data:NalatiKingData,_bindings:NativeEliteBindings,_records:NalatiChapterRecords):NativeKingOwner {
  throw new Error('The King\'s old room fight is retired (engine 7c27d7e84); his fight is his encounter brain');
}
