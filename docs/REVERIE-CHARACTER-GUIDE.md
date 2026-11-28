# Reverie: character rules and look provenance

Source of truth: `Reverie-character-studio.zip` in the owner's Google Drive (`Reverie/`, ZIP sha256 prefix `0c295fd3ca7afdfe`). All 79 entries in its `SHA256SUMS.txt` verified on 2026-11-28. The approved PNGs in that kit stay the reference; files here are derivatives.

## Who she is

- **Reverie**, she/her. Her name means "a pleasant daydream."
- Personality: friendly, artistic, thoughtful, gentle, quietly encouraging, professional.
- Appearance: the approved cream-and-ginger cat, unchanged.
  - Ginger forehead patch on the **viewer's right**, plus ginger inner ears and cheeks.
  - Large forest-green eyes and short whiskers.
  - Thick, smooth, dark forest-green outlines.

## Hard rules for the app

1. **Never mirror, recolor or redesign her.** Cat Samurai's "no beige" rule applies to app surfaces only. It never changes her cream fur or ginger markings.
2. **Never crop her ears, whiskers or props.** Keep the artwork's aspect ratio and some clear space around it.
3. **Prefer art with no words in it.** The official lockups carry the old wordmarks (Focus, Vision, Telescope, Target, Horizon). Inside the app, use the word-free looks below. Don't show an old wordmark under an Option E label.
4. **Words carry the meaning.** Her pictures are decorative (`alt=""`). Instructions and status stay in readable text.
5. **She never certifies anything.** A picture of her must not suggest that tests passed, that a project is safe, or that it's ready to launch. Only measured evidence can say that.
6. **She never appears in customer exports.** `src/test/option-e-and-reverie-looks.test.tsx` enforces this.
7. **Frequency.** The kit suggests using her sparingly. The owner has since asked for her to appear often, in different looks. Each screen gets one look and one short tip. Don't stack several looks on one screen, and don't use her in error messages.

## Looks in the app (`public/brand/looks/`)

All looks are rebuilt by `scripts/rebuild-reverie-looks.py <kit-dir> public/brand/looks`. The script:

- removes wordmarks by connected-component analysis, never by cutting a rectangle through the art;
- adds 3.5% clear space;
- caps the longest side at 440 px;
- refuses any output whose art touches the image edge.

| Look      | Kit master                                                       | sha256 (prefix)    | Where she wears it                          |
| --------- | ---------------------------------------------------------------- | ------------------ | ------------------------------------------- |
| archer    | `logos/reverie-focus-archer-lockup.png` (wordmark removed)       | `6a66e627f9afee67` | How it works                                |
| painter   | `logos/reverie-vision-painter-lockup.png` (wordmark removed)     | `ffa915d52cf278a2` | Design, Before & after                      |
| astronaut | `logos/reverie-telescope-explorer-lockup.png` (wordmark removed) | `ccd2bbb2932bea05` | Check, Inspect a build, Check a live site   |
| hoop      | `logos/reverie-target-prepare-lockup.png` (wordmark removed)     | `a617679894524b7a` | Download, tour step "trial"                 |
| sunrise   | `logos/reverie-horizon-next-steps-lockup.png` (wordmark removed) | `dcea76400e406a61` | Progress, Site monitor                      |
| kite      | `stickers/reverie-walking-with-kite.png`                         | `7c57fa31fdab3c65` | Compare looks, Walkthrough, tour welcome    |
| map       | `stickers/reverie-reading-garden-map.png`                        | `0df63e7069083567` | Plan, tour step "review"                    |
| rocket    | `stickers/reverie-red-rocket.png`                                | `3bc765378182f489` | Refine, tour step "publish"                 |
| parcel    | `stickers/reverie-presenting-parcel.png`                         | `378cf55ab0c949b4` | Brand collections, tour step "pack"         |
| reader    | `stickers/reverie-reading-book.png`                              | `dd05f27c169cfc1c` | Saved, Blind review, About Reverie, Privacy |
| face      | `stickers/reverie-friendly-face.png`                             | `c9787561ed400f0b` | Jump to… menu                               |

`src/lib/app-modules.ts` is the authority for which module wears which look. The About Reverie page lists them live.

## Making a new look

Follow the kit's `character-guide.md`:

1. Attach the approved board and the closest PNG as references.
2. Change only the pose, the expression and one prop.
3. Use a transparent background with no words.
4. Check her eyes, ears, ginger patch, cheeks, whiskers, paws and outline against the references at small display size before accepting the look.

The kit's reference prompt is a starting point. It doesn't guarantee an identical result.

Lockups with new Option E words (Plan, Design, Refine, Check, Download) don't exist yet. If you want them, generate them from the kit's references and get the owner's approval first. Never edit the original lockups.
