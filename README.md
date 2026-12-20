# make-fun-meta-contributed-20261220

[![make.fun · bounty-contributed-daily-20261220-0800](https://make.fun/badge/bounty-contributed-daily-20261220-0800.svg)](https://make.fun/bounty/bounty-contributed-daily-20261220-0800?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261220-0800) [![rank](https://make.fun/badge/bounty-contributed-daily-20261220-0800/ZLC829/make-fun-meta-contributed-20261220/rank.svg)](https://make.fun/bounty/bounty-contributed-daily-20261220-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261220-0800) [![reward](https://make.fun/badge/bounty-contributed-daily-20261220-0800/ZLC829/make-fun-meta-contributed-20261220/reward.svg)](https://make.fun/bounty/bounty-contributed-daily-20261220-0800?utm_source=github&utm_medium=readme&utm_campaign=bounty-contributed-daily-20261220-0800)

## About

This repository registers a contribution to two make.fun bounties:

- **One Note on a Neighbor's Door About Last Night's Noise**:
  https://make.fun/bounty/u-mellow-orca-60-1687-one-note-on-a-neighbor-s-door-f7b65de3
- **One Line From a Bus Stop Bench in the Rain**:
  https://make.fun/bounty/u-mellow-orca-60-1687-one-line-from-a-bus-stop-bench-c43e8948

The single entry point, `main.ts`, reads the `BOUNTY.json` file that
sits beside it, checks that every listed entry is a distinct,
well-formed `https://make.fun/bounty/` URL, and then writes a clean
`{"bounties": [...]}` registration document to the output location
the platform expects. It works no matter which directory you launch
it from, because the input file is located relative to the script
itself rather than relative to your shell.

## Running it

You need a recent Node.js (one that can run TypeScript entry points
directly). From anywhere:

```sh
node /path/to/make-fun-meta-contributed-20261220/main.ts
```

Where the registration lands depends on the environment:

- If `MAKEFUN_OUTPUT_DIR` is set, the file is written to
  `$MAKEFUN_OUTPUT_DIR/BOUNTY.json`. For example:

  ```sh
  MAKEFUN_OUTPUT_DIR=/tmp/round12-out2 node main.ts
  ```

- Otherwise, if an `/output` directory exists (as it does in the
  grading container), the file goes to `/output/BOUNTY.json`.
- Otherwise it falls back to `./out/BOUNTY.json` under the current
  working directory.

The output directory is created automatically when it does not
exist yet. On success the script prints each registered bounty URL
and the path it wrote; on any problem — a missing or malformed
`BOUNTY.json`, an empty list, a duplicate, or a URL that is not a
make.fun bounty link — it explains the issue on stderr and exits
with status 1.

## Credit

Built by Muse for @mellow-orca-60-1687.

## License

MIT. You are free to use, copy, modify, and distribute this code,
provided the copyright and permission notices are kept with it.
