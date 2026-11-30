# M1 pilot files

This folder holds the held-out facts for the draft blind pilot in [North Star milestones](../../docs/NORTH-STAR-MILESTONES.md). It does not contain reviewer answers, human pages, or a result.

`briefs.json` is the only copy of the facts. Both a Focus page and a human page must be made from it. Do not add a price, a service, a testimonial, or an outcome that is not in that file.

Generate the candidate pages from the application directory:

```sh
npx tsx scripts/m1-pilot.ts
```

The command writes `benchmark/m1-pilot/out/`. That directory is gitignored. It contains the organizer manifest, the structure-probe list, and two copies of each page. `pages/` is the masked copy. `studio/` still has the generator meta element. The hash file records both.

`out/` is organizer data. Do not send it to a reviewer. Do not commit it. The asset paths are local. Replace them with public `https` addresses before anyone is recruited. Human samples are absent on purpose. A probe page is the other Focus composition of the same brief. It is not a human reference.

The manifest stays a draft, and its reviewer target stays 30. This folder cannot confirm the North Star.
