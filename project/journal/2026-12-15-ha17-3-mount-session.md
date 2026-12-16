# HA17: the riding session on the horse's mount (lane ha17-3)

`mounts` on now also writes the page's riding session onto the horse's
species `mount` row (format c55bbbe4's `session`): the programs and reins,
preset, rest point, taming binding and rail, naming panel, owner
`nalati.riding`, the taming entry's `riding`/`ride` names, the seated
shepherd, and the page's thrown hit (the mount has no `thrown`: the server
never threw a rider, and turning that on is Jake's call). So no
`riding/session.json`, no `riding/mounted-figure.json`, no `riding.session` or
`taming.entry` plan rows; the Explorer's shepherd drops its seat file.

Build env: the format patch carries format plan/ha17-3; the build patch's
bundled mount schema gains the `session` field and the specimen's optional
`json` by hand (no recompile). Off, only the source hashes and the session
file's embedded jsonSchema (profile and roads optional) move.
