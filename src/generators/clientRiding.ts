import { authorFormatRows } from '@wildshard/sdk/formatJsonSchema';
import reins from '../data/reins.json' with { type: 'json' };
import type { NalatiRidingPrograms } from './ridingRows.mjs';
import { NALATI_ECOLOGY as ecology } from './ecology.mjs';
import nativeRide from '../data/nativeRiding.json' with { type: 'json' };
import headlessBoot from '../data/headlessBoot.json' with { type: 'json' };
import namePanel from '../data/namePanel.json' with { type: 'json' };
import assembly from '../data/headlessAssembly.json' with { type: 'json' };
import type { Shardfile } from '@wildshard/format/shardSchema';
import type { nalatiMountedFigure } from './mountedFigure';

/** Native session rows preserve the same programs, hitch point and naming UI (GR6: from the build's riding program). */
export function nalatiRidingSession(ridingPrograms: NalatiRidingPrograms): ReturnType<typeof authorFormatRows<'riding.ClientRidingSessionSchema'>> {
  return authorFormatRows('riding.ClientRidingSessionSchema', {preset:ridingPrograms.client,programs:{...ridingPrograms,reins},profile:{speeds:ecology.modes.ride[0].gaits,thrownDamage:nativeRide.thrownDamage,thrownLabel:nativeRide.thrownLabel},roads:headlessBoot.roads,rest:headlessBoot.rest,taming:{binding:assembly.constants.nativeTaming.binding,rail:assembly.constants.nativeTaming.rail},naming:{panel:namePanel,action:'save',maximum:16,notice:'Your horse is ',bondedFeat:'tame'},figure:'riding/mounted-figure.json'});
}

type MountSession = NonNullable<NonNullable<Shardfile['rows']['species'][number]['mount']>['session']>;
/** HOST-AUDIT HA17 (switch `mounts`): the same session on the horse's species `mount` row, in place of the session file,
 *  the figure file and the `riding.session` and `taming.entry` plan rows (the engine stands both in under the owner).
 *  Its speeds and roads are the mount's own gaits and roads tag; the mount has no `thrown` (its server never throws a
 *  rider), so the page's thrown hit rides here. */
export function nalatiMountSession(ridingPrograms: NalatiRidingPrograms, figure: ReturnType<typeof nalatiMountedFigure>): MountSession {
  const { approach, breaking, riding, initial } = ridingPrograms;
  return { owner: 'nalati.riding', preset: ridingPrograms.client, programs: { approach, breaking, riding, initial, reins }, rest: headlessBoot.rest,
    taming: { binding: assembly.constants.nativeTaming.binding, rail: assembly.constants.nativeTaming.rail, publish: 'riding', object: 'ride' },
    naming: { panel: namePanel, action: 'save', maximum: 16, notice: 'Your horse is ', bondedFeat: 'tame' }, figure,
    thrown: { damage: nativeRide.thrownDamage, label: nativeRide.thrownLabel } } as unknown as MountSession;
}
