# nal-quests: the chapter view on the quest table (switch `quests`, off)

HOST-AUDIT HA19's last four Nalati names are the chapter view: the
`quest.chapter-view` plan row and its three files, `quests/content.json`
(the view: speakers, places, the kokpar program, the view's wiring),
`quests/chapters.json` (the chapters' presentation) and
`quests/carried.json` (the goat). The client's chapter view reads all
three; the server's chapters host reads all three and keys on the
content file; the server's places read the content's places.

Switch `quests` (off) writes them as format 0.118's `chapterViews`,
`chapterStories` and `carriedProps` rows (chapterTable.ts) and ships
neither the files nor the plan row. The view's `story` and `carried` now
name rows; the view row's `entry` is the plan row's three owners. The
goat comes from the places bake, which the output step already caches,
so the declaration reads the same bytes.

No `server/quest` section here, so no `servers` row, frame or secret:
the chapters host is the server half. No step rule is conditional in a
way a `quest.as` would decide (the decision program already runs), so no
quest.as.
