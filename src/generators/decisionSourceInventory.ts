/** Complete original authored AssemblyScript inventory; the compiler still charges every source line. */
export const NALATI_DECISION_SOURCES: readonly string[] = [
  "behaviour/admission.as",
  "behaviour/balbal.as",
  "behaviour/chapter.as",
  "behaviour/creatureViews.as",
  "behaviour/eliteViews.as",
  "behaviour/heldWeapons.as",
  "behaviour/herdBindings.as",
  "behaviour/herdDrive.as",
  "behaviour/herdGroup.as",
  "behaviour/herdTick.as",
  "behaviour/kokpar.as",
  "behaviour/mounts.as",
  "behaviour/mountsProject.as",
  "behaviour/pack.as",
  "behaviour/pasture.as",
  "behaviour/pastureProject.as",
  "behaviour/pastureWind.as",
  "behaviour/qara.as",
  "behaviour/qaraCharge.as",
  "behaviour/riding.as",
  "behaviour/tamingApproach.as",
  "behaviour/tamingBreak.as",
  "behaviour/tamingCoordinator.as",
  "behaviour/titan.as",
  "behaviour/titanClockFrame.as",
  "behaviour/titanCombined.as",
  "behaviour/titanCommands.as",
  "behaviour/titanFire.as",
  "behaviour/titanFireView.as",
  "behaviour/titanRules.as",
  "behaviour/titanSchedules.as",
  "behaviour/titanTrail.as",
  "behaviour/titanView.as",
  "behaviour/titanWhirlsView.as",
  "behaviour/titanWind.as",
  "behaviour/weather.as"
];

/** HA18: the Golden King's sources, compiled (and charged) only into admission, and only with `king` on (admissionProgram.ts). */
export const KING_SOURCES: readonly string[] = ['behaviour/goldenKing.as', 'behaviour/admissionKing.as'];
/** HA18: the Storm Titan's law (its brain's own module, with `titan` on); titanSub.as and titanRows.as are generated. */
export const TITAN_SOURCES: readonly string[] = ['behaviour/titanBrain.as'];
/** HA18 (lane nal-fights): the night patrol's law (its brain's, with `timed` on); timedSub.as and timedRows.as are generated. */
export const TIMED_SOURCES: readonly string[] = ['behaviour/timedBrain.as'];
/** HA18 (lane elites): the wind elite's law (folded into the mounts module, with `elites` on); windRows.as and mountsWind.as are generated. */
export const WIND_SOURCES: readonly string[] = ['behaviour/windBrain.as'];
/** HA18 (lane elites-2): Aqbars' law (folded into the mounts module beside the wind's, with `elites` on); aqbarsRows.as and mountsElites.as are generated. */
export const AQBARS_SOURCES: readonly string[] = ['behaviour/aqbarsBrain.as'];
/** HA18 (lane elites-3): Kokbori's law (folded into the mounts module beside the other two, with `elites` on); kokboriRows.as is generated. */
export const KOKBORI_SOURCES: readonly string[] = ['behaviour/kokboriBrain.as'];
/** HA18 (lane elites-4): argymaq's law (folded into the mounts module beside the other three, with `elites` on); argymaqRows.as is generated. */
export const ARGYMAQ_SOURCES: readonly string[] = ['behaviour/argymaqBrain.as'];
/** HA18: the brains' sources, which no other program is compiled with or charged for. */
export const BRAIN_SOURCES: readonly string[] = [...KING_SOURCES, ...TITAN_SOURCES, ...TIMED_SOURCES, ...WIND_SOURCES, ...AQBARS_SOURCES, ...KOKBORI_SOURCES, ...ARGYMAQ_SOURCES];

/** HA18: an authored `behaviour/*.as` map without the King's sources, so a program other than admission is neither
 * compiled with nor charged for them (each compile's line budget counts every source it is given). */
export function withoutKing(authored: ReadonlyMap<string, string>): ReadonlyMap<string, string> {
  return new Map([...authored].filter(([name]) => !BRAIN_SOURCES.includes(name)));
}
