# Unmerged work to go over

Noted 2026-12-22, during a branch cleanup. These commits are not in `development` and have
not been cherry-picked. Decide next iteration whether to take or drop each one.

| Branch | Where it is | Commit | What it holds |
| --- | --- | --- | --- |
| `fix-shoreline-waves-and-add-connectors` | GitHub | `23fe9b6` | Hero shadow includes a-land's instanced objects by default (`includeInstanced = true`; still `false` on `development`). The commit comment says it was browser-confirmed. Also closes the shore pass log in `WATER-TYPES-PROGRESS.md`. |
| `aerial-perspective-volume` | David's machine only | `3a05115` | Water looks through a-starry-sky's aerial perspective volume. Shelved for review; pairs with a-starry-sky's `aerial-perspective-volume` branch. |
| `release-0.3.0` | David's machine only | `2a31323`, `97065dd` | "Fix the black ocean: one tone curve at one exposure", and its `UPDATE.md` entry. Compare with [07 §4](./07-physical-units.md#4-fix-the-waters-tone-curve-is-not-the-lands) before taking it: it dates from 2026-08-16 and may be out of date. |

The two local-only branches cannot be fetched until they are pushed.
