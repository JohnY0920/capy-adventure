# Capybara Adventure

A falling-notes piano game about capybaras. Press the right piano key as each drop touches the water, finish jobs, level up your capybara, and unlock secret ones alone or with a friend.

## How it plays

- **Pond opening.** Mochi the helper says hi and teaches the first notes.
- **Jobs.** Six places, each with a Japanese song: Sakura Sakura, Yuki, Usagi, Hotaru no Hikari, Soran Bushi, and Itsuki no Komoriuta. Harder songs and more piano keys (5, then 8, then 13) open as your Piano Rank goes up.
- **Daily jobs.** Five new jobs each day. Finishing all five pays $20 of pretend money. The day changes at midnight on the player's device.
- **Shop.** Hats, glasses, note styles and pond decorations.
- **Capybaras.** 3 to start with, 91 secret ones from jobs, and 7 from beating the boss with a friend. Job secrets unlock by finishing a song, earning stars, or reaching a combo. Finishing a song unlocks one secret capybara from that song. Finish it again to meet the next one. After all 101, every 2 jobs brings a new one, forever.
- **Friends.** One player makes a room and the other joins with its 4-letter code. Both play the same song and hurt the same boss.

Play by touch, mouse or computer keyboard: `A S D F G H J K` are the white keys, `W E T Y U` are the black keys, `Space` uses the special move and `Esc` pauses.

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev
```

No accounts, keys or database setup are needed. Without `DATABASE_URL`, online rooms use a local PGlite database in `.pglite/`. With `DATABASE_URL` set, they use that Postgres database, and `npm run build` applies the files in `migrations/`.

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/game/songs.ts` | Songs, difficulty and how a song becomes falling notes |
| `src/game/engine.ts` | Timing, scoring, special moves and the smooth clock |
| `src/game/capybaras.ts` | The 101 capybaras and the generator for new ones |
| `src/game/progress.ts` | Levels, daily jobs, money and unlocks |
| `src/game/audio.ts` | Piano and sound effects, made in the browser |
| `src/components/` | Screens, capybara art and backgrounds |
| `src/lib/rooms.ts` | Online room rules |

Progress is saved in the browser, so each device has its own game.
