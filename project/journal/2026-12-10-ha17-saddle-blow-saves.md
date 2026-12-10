# HA17: a blow from the saddle, the argymaq's row, saves across the switch (lane w2-nalati, fifth session)

Linked builds: sharddev plan/w2-sdk-nalati 21004734 (rebased onto plan/w1-sdk f4ec599c, its three camp commits),
format plan/w2-format-nalati 4370164, engine plan/w2-nalati 8b989a06f. Old is `WS_HA_PORTS=water`, new `water,ride`.

- **A blow from the saddle.** The fourth session's beat stood the rider beside a wolf and the sabre's passes swung past
  it on both sides. `WS_FIGHT` now holds the nearest wolf at the sabre's reach on the rider's right (1.6 m ahead, 0.9 m
  aside) for the ride's first 600 ticks, the look pitched at it, and swings every 30 ticks. The right pass lands: 4 blows
  from the player, 114 damage (24, 26, 29 and the kill on creature:1, then 35 on creature:25), and every one of 21
  events, every body and the seat equal every tick over 13736 ticks.
- **Saves across the switch.** `WS_ACROSS`: the old build's own room saved at breaking tick 250 (tick 5021) and mid-fight
  in the saddle (ride tick 300, tick 12536) restores in the switched build and plays 8715 and 1200 ticks equal to the old
  build's own. The engine adopts the old ride law's seats into the declared step (engine journal
  2026-12-10-ha17-saves-across-switch). Bonds stay where they are (the quest book's flag and the room's bodies): plays
  unchanged, migrate the minimum. Moving them to HA29 player-doc rows is a later option, not this port.
- **The argymaq.** The old ride host posed and rode two kinds, horse and argymaq (`nativeRiding.json` `kinds`), at the
  horse's gaits and stride. Switch `ride` now gives the argymaq's species its own mount row with the horse's gaits, stride
  and rules, so its bodies keep the stride the old host kept. Probe (both builds, 1200 ticks, the argymaq taken to break
  at tick 600 and spurred on): stride phase and place equal every tick; both seats refuse it as a plain mount and take
  it to break. Not proven: a real breaking of it. The engine's taming pilot walked at the argymaq for 40000 ticks in
  both builds and never started breaking (its herd is the elite's, which wins by beating it and scales the bonded horse);
  that path needs its own pilot.

Held: step 6 (camps) and step 7 (one build with every switch on), next.
