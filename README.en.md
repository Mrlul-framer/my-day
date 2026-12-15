[Русский](README.md) | **English**

# My Day

A personal dashboard built as a set of colored tiles, like a news portal. It combines a profile, a calendar, habits, real news picked for your interests, and a few entertainment extras (horoscope, daily intention, tarot, dice). The news order adapts to your feedback, and you can see why each article is where it is.

Built for the "Personal calendar and news" test task.

The interface is available in two languages (Russian and English) with a switch in the header. There are light and dark themes. Icons come from the Lucide library.

## Run it

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other commands:

```bash
npm test
npm run typecheck
npm run build
npm start
```

No API keys, accounts or paid services are needed. The news comes from public RSS feeds.

## How to check it

1. **Profile and validation.** Enter a name, a birth date and at least one interest. Try an empty name, a future date, a date before 1900 and no interests: each shows an inline error. A valid profile shows your age, zodiac sign and days until your birthday.
2. **Habits and persistence.** Add a habit, tick it, reload the page. The habit and the mark are still there. Use the day bar or calendar to move to another day: the marks belong to the selected day.
3. **News and adaptation.** Open News. Every article shows a score and the reasons behind it. Tap interests to change them: the order is recalculated at once. Press "Interesting" or "Not interesting" on a few articles and watch the order change and the Adaptation tile bars move. Press "Reset adaptation" to go back to the starting values.
4. **Entertainment.** Pick a day, read its horoscope and intention, choose a tarot card, roll the dice.
5. **Language and theme.** The EN/RU switch and the theme button are in the header. Both choices are saved. The dark theme is applied before the first paint, so refreshing the page does not flash a light screen.
6. **Errors.** If a source is down you see which ones. If every source is down you see an error with a retry button, or saved headlines marked as saved.

## Features mapped to the task

| Requirement | Where |
|---|---|
| Profile with birth date and interests, age and zodiac | `ProfileTile`, `ProfileForm`, `lib/age.ts`, `lib/zodiac.ts` |
| Calendar and habits with history | `CalendarTile`, `HabitsTile`, `lib/habits.ts` |
| Horoscope and intention for the chosen day | `HoroscopeTile`, `lib/horoscope.ts` |
| Tarot card and dice | `TarotTile`, `DiceTile` |
| Real news with title, source and link | `/api/news`, `server/news.ts`, `NewsTile` |
| Profile and interests used, reasons shown | `lib/ranking.ts`, reason chips in `NewsTile` |
| Persistence after reload | `store/useAppStore.ts` |
| Adaptation by feedback, reset | `lib/adaptation.ts`, `AdaptationTile` |
| Birth date validation, unavailable sources | `lib/validation.ts`, error states in `NewsTile` |
| Entertainment clearly marked | "Entertainment only" badge and a note on each of those tiles |
| Two languages | `lib/i18n/`, `lib/useI18n.ts`, `data/*.ru.json` |

## Data and external services

- **News:** RSS feeds of BBC News, The Guardian, NPR and Al Jazeera (20 feeds, listed in `src/lib/feeds.ts`). They are fetched on the server in `src/server/news.ts`, parsed with `rss-parser`, de-duplicated by link, and cached in memory for 10 minutes. The Refresh button forces a reload, but not more often than every 30 seconds.
- **Everything else is local:** horoscope templates (`src/data/horoscope.en.json`, `horoscope.ru.json`) and the tarot deck (`src/data/tarot.en.json`, `tarot.ru.json`, 22 major arcana).
- Headlines are in English because that is what the feeds publish. The interface around them is translated.
- If you cannot reach those feeds (for example a restricted network), the app still runs and shows the error states. No fake news is ever shown.

## Where state is stored and how to reset it

State lives in the browser's `localStorage` under the key `myday-state-v1` (profile, habits, habit marks, tarot cards by day, last 10 dice rolls, adaptation, theme, language). The last successful news response is also saved under `myday-news-cache-v1` so saved headlines can be shown, clearly labelled, when live news fails.

Reset options:

- **Reset adaptation** (Adaptation tile): clears weights, votes and the feedback log. Your profile, habits and interests stay.
- **Delete my data** (Profile tile): clears everything except the theme and language.
- Or remove both keys in your browser's developer tools.

## News ranking

Each article gets a score that is the sum of visible reasons:

| Reason | Value |
|---|---|
| Article topic is one of your interests | +2.00 |
| Interest keywords found in the title | +0.50 each, at most +1.50 |
| Topic adjustment from your feedback | -2.00 to +2.00 |
| Publisher adjustment from your feedback | -2.00 to +2.00 |
| Words from titles you reacted to | summed, limited to -2.00 to +2.00 |
| Freshness | +1.00 fading to 0 over 48 hours |

Articles marked "Not interesting" are moved to the bottom and dimmed.

Only interests and feedback are used for picking news. Age and zodiac sign are not, on purpose: they are weak and stereotyped signals. Interest keywords are English because the headlines are English.

### Adaptation signals and rules

All adjustments start at 0.00.

| Action | Topic | Publisher | Up to 3 title words |
|---|---|---|---|
| Interesting | +0.30 | +0.10 | +0.15 each |
| Not interesting | -0.40 | -0.20 | -0.20 each |

- Every adjustment is limited to the range -2.00 to +2.00, so a few clicks cannot take over the feed or hide a topic completely.
- A vote on an article replaces any earlier vote on it: changing your mind does not stack. Pressing the same vote again removes it, and the exact applied amounts are reversed.
- The Adaptation tile shows the starting values, the rules, current bars for topics and publishers, the strongest words, and the last 10 feedback events with their effects.
- Title words are the three longest words of a title with at least 4 letters, ignoring a small stop word list.

## Rules I chose for entertainment and days

- **Horoscope and intention:** generated from templates with a seeded random generator (sign + date), so the same sign and day always give the same text, also after a reload. It is labelled as entertainment and not advice. The Russian and English templates are in the same order, so switching language keeps the same choice for a given day.
- **Tarot:** one card per calendar day. You choose from five face-down cards, the card is revealed after your click and saved for that date. Coming back to that date shows the same card. To draw again, select another date. Reversed cards appear with 35% chance. Randomness comes from `crypto.getRandomValues`. Only the card number is saved, so switching language keeps the same card and translates its text.
- **Dice:** you can roll as often as you like. The result only appears after pressing the button, and does not show again after a reload. The last 10 rolls are kept in a list. Dice have 4, 6, 8, 10, 12 or 20 sides, rolled without modulo bias. The maximum on any die gives a big effect (glow, confetti, a "Maximum roll!" badge), and one below the maximum gives a smaller one ("Almost the maximum!"). The rule is `winTier` in `lib/dice.ts`.
- **Habits:** a mark belongs to one day. A habit starts on the day selected when you add it (or today, if that day is in the future), so you can backfill by selecting a past day first. Days before the start and future days cannot be marked. History shows the last 30 days and the current streak (a streak stays alive until the end of today).
- **Day keys:** days are stored as local `YYYY-MM-DD` strings. UTC conversion is avoided, because it can shift the date by one near midnight.
- **Leap day birthdays:** observed on 28 February in years that are not leap years, for the age, the countdown and the calendar marker alike.

## Languages and theme

- **Language:** on first visit the browser language is used (Russian for a Russian browser, English otherwise). The EN/RU switch in the header saves your choice. Texts live in `src/lib/i18n/en.ts` and `ru.ts` and share one type, so TypeScript will not let a translation go missing. Dates and "time ago" use `date-fns` locales. Russian plural forms are handled in `lib/i18n/plural.ts`.
- **To make Russian the default:** in `src/lib/useI18n.ts` make `detectLanguage()` return `"ru"`, and in the `themeScript` in `src/app/layout.tsx` set `nav` to `"ru"`.
- **No dark mode flash:** a tiny script in `<head>` (`src/app/layout.tsx`) reads the saved theme from `localStorage` or the system setting and sets `data-theme` before the first paint, so the page is drawn in the right colors from the start.
- **Icons:** Lucide (`lucide-react`), hidden from screen readers when text sits next to them. Zodiac signs remain Unicode text symbols, forced to text style.

## Project structure

```
src/
  app/               page, layout, global styles, /api/news route
  components/        one file per tile plus form, day bar, controls
  lib/               pure logic: dates, age, zodiac, validation, habits,
                     adaptation, ranking, horoscope, tarot, dice, feeds
  lib/i18n/          English and Russian dictionaries, plural rules
  server/news.ts     RSS loading, parsing, caching
  store/             persisted app state and toast state
  data/              horoscope templates and tarot deck in two languages
tests/               unit tests for the logic and dictionaries
docs/ai-history/     AI conversation history for the submission
```

## Key decisions

- **Next.js route handler for news:** browsers cannot read most RSS feeds directly because of CORS. The server fetches them, shares a short cache, and returns one clean JSON shape.
- **RSS instead of a news API:** no key, no quota, no paid plan, real publishers, and each item links to the original article.
- **Pure logic in `lib/`:** ranking and adaptation are plain functions, so they are easy to test and the order recalculates instantly when interests or feedback change.
- **Ranking reasons are stored as data:** a `Reason` holds a kind and values, and the text is built by the dictionary of the chosen language, so the same explanation translates when you switch.
- **Error codes instead of texts:** validation returns codes (`birthFuture`, ...) and the text comes from the dictionary.
- **localStorage and no database:** nothing to configure, easy to review, works offline after the first load. The cost: state does not follow you between devices.
- **Custom date picker instead of the native one:** a native `<input type="date">` looks different in every browser and ignores the app theme and language. `DatePicker` draws its own calendar: days, months and years (so a birth year is quick to reach), min and max limits, keyboard control (arrows, PageUp and PageDown, Esc) and both languages.
- **Zustand with `persist`:** one small store, one versioned key. Hydration is done after mount so the server and browser output never disagree.
- **One layout, two shapes:** three columns on wide screens, one column with a bottom tab bar on narrow screens.
- **Accessibility:** labelled form fields and inline errors, visible keyboard focus, `aria-pressed` and `aria-checked` states, polite live regions for toasts, and reduced-motion support.

## Known limitations

- News is English only, and limited to the listed feeds.
- The in-memory news cache resets when the server restarts, and is per server instance on serverless hosting.
- State is per browser. Clearing site data deletes it. There are no accounts.
- If a feed changes its address, it shows up in the "sources unavailable" notice until `src/lib/feeds.ts` is updated.
- Keywords for topic matching are a short hand-written list, not a language model.
- Horoscope, intention and tarot texts are short templates, written for fun.
- The saved-headlines fallback uses the last successful response of this browser only.

## AI history

Put the exported conversations with the AI tool in `docs/ai-history/`, numbered in the order they happened, for example `01-planning.md`, `02-build.md`. Remove any keys, passwords or personal data before submitting. If part of the history is not available, say so in that folder.
