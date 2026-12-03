# Ring 2 cooks the prepared product (meta DEV-TOOLS)

- Main's ci went red on ring-2's cook-play from engine 0.1.117: its cook
  refuses a zone over the 100 MB cap (engine ce762ed6d, ZONE-SIZE-LIMITS
  ZL7; Jake's J547, refuse, never warn). Run 47075972711: phone whole set
  104,926,571 B.
- cook-play cooked `out/` as built, unprepared. With no preparation the
  phone whole set holds every non-desktop file. Upload prepares first
  (publish.yml, `wildshard prepare`), which records the phone fence.
  Locally on 2790d58: unprepared 102,208,460 B, refused; prepared phone
  whole 65,866,350 B, entry 41,475,771 B, desktop whole 85,321,740 B.
- So the test now prepares a copy of the product in phone WebKit, as
  upload does, then cooks it. Other Ring 2 steps keep reading `out/`.
  No cap moved.
- Guards: cook-play asserts the cook went by a `current` preparation, so
  an unprepared cook fails by name. ci-limits checks both workflows
  install WebKit before cook-play and that the test prepares.
- The test limit grows 5 min for prepare (recorder limit 300 s; Linux
  WebKit enters in 210 to 260 s); the wait step goes 47 to 52 min.
- 5e5a0f8's CI (47089192288) prepared fine but `pack` refused: the copy
  sat in the system temp dir with no package.json above it, and pack
  reads the shard version from the nearest one. Locally the scratch was
  inside the repo, so it passed. The copy now lives in the repo's tmp/.
