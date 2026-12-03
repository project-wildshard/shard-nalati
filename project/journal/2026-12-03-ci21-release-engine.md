# ci21-source reads a release engine's commit from its tag

> Written by: Claude (lane opus-dev-tools, meta DEV-TOOLS DT3b)

ci21-source has been red since the sdk 0.9.12 bump (ci 47043000833,
then 47051677359, 47053269534 and 47068384257). The job's candidate is
the exact commit of the engine the SDK installs, read from the npm
package's gitHead. The -next engines named one; the releases from
0.1.116 on are published from their tag's export with no .git, so
0.1.117 names none, the step threw, and the upload step then said "No
files were found with the provided path: tmp/ci21-source/".

A release engine's exact commit is its tag's, so with no gitHead the
script asks the engine repo for `v<version>` (peeled) with
`git ls-remote`; the job already points github.com at the app token.
A prerelease with no gitHead, or a release with no tag, still refuses
and asks for the engine input. 0.1.117 reads as 2792d370b, and the
producer and candidate selection steps take it locally.

Guard: test/installed-engine.test.mjs in `pnpm check:candidate`.
