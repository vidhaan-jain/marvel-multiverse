# MCU: A Retelling

The Marvel multiverse retold as one story by Vidhaan Jain, as an interactive website:

- **Read**: every chapter and What If…? story, colour-coded by universe exactly like the book,
  with search across the whole book, adjustable text size, and "continue where you left off".
- **Universes**: a guide to every Earth, in its book colours, with the chapters set there.
- **Yggdrasil**: the Sacred Timeline as a tree. Branches are realities and dots are events.
- **Timeline**: the same events as a filterable list.

## Writing and editing the story

The story lives in `content/stories/`, one file per chapter or What If…? story, numbered in
reading order. Open any of them in VS Code and edit the text directly. The site rebuilds the book
every time you run `npm run dev` (or run `npm run book` while it's running, then refresh).

```
---
type: chapter                 chapter, what-if or intro
number: 38
title: The Age of Ultron
part: 8
time: 2015
universe: earth 616
---

::: earth-616

A paragraph. Leave an empty line between paragraphs. *Stars* make italics.

Tony: Lines like this become script-style dialogue.

:::

::: earth-10005

Text in here is shown in Earth-10005's colours.

:::
```

- **Add a chapter:** copy an existing file, give it the next number (e.g. `051-chapter-38-....md`) and edit it.
- **Universe names** you can use after `:::` are listed in `src/lib/themes.js`. Their colours were taken
  from the book's pages, so change them there if you redesign a universe.
- **Saga and part titles** are in `content/book.json`.
- **Pictures** live in `public/images/`. Add one to a chapter with a line like
  `![caption](images/book/a18-3.webp "side")`. The last word can be `wide`, `side` or `plate`.
  Add `banner: images/...` to a story's header for a poster at the top.

## The glossary

`content/glossary/` has one file per category: `characters.md`, `locations.md`, `objects.md`,
`groups.md` and `concepts.md`. Each entry looks like this:

```
## Tony Stark
aliases: Iron Man, Tony, Stark
universe: earth-616
related: Howard Stark, Pepper Potts
A genius inventor and the heir to Stark Industries…
```

The site works out the rest by itself: which chapters mention the entry, its first mention, and a
portrait (any book picture whose caption is the entry's name). The first mention of each entry in a
chapter becomes a link with a pop-up card. `universe:` stops names from being mixed up, so "Peter" in
an Earth-96283 chapter means that world's Peter Parker.

## Family trees and looks

- **Family trees** live in `content/glossary/families.md`, written as indented lists (`A + B` is a couple,
  children go underneath, notes go in brackets). Every character in a tree gets a "Family" section on
  their glossary page, with their own place highlighted.
- **Looks:** each character page shows every book picture captioned with their name. To add costume
  changes, put pictures in `public/images/looks/<entry-id>/` (the id is the end of the profile's web
  address, e.g. `tony-stark`). File names become captions: `01-mark-1-armour.jpg`.

## Laying out pictures yourself (Edit layout)

While the site runs on your computer (`npm run dev`), every chapter has an **✏️ Edit layout** button at the top.
It never appears on the published website.

1. Click **✏️ Edit layout**.
2. Click any picture. A settings bar appears at the bottom:
   - **Size**: XS to Full, the slider, or drag the yellow dot on the picture's corner.
   - **Place**: left, centre or right. Tick *Text wraps around* to let the text flow beside it.
     Tick *Edge to edge* to let it break out of the card (it can then grow up to 130%).
   - **Crop**: square, wide, tall or portrait. *Focus* slides which part stays in view.
   - **Picture**: move it up or down between paragraphs, replace it with a file from your computer,
     edit its caption, or delete it.
3. Hover between two paragraphs to see **+ picture** and add a new picture there.
4. Click **Save**. The chapter file is updated and the page reloads where you were.
   The previous version of the chapter is kept in `content/.backups/` in case you want it back.

Pictures you add or replace are saved in `public/images/book/uploads/`.
In the chapter file a picture's layout looks like `"w=40 right wrap crop=square"`, so you can also edit it by hand.

## Checking the pictures

Open `#/review-images` (e.g. http://localhost:5173/#/review-images). It flags pictures that are small,
blurry, very dark or used twice. Mark each as *replace* or *remove* and press "Copy my list".

## Yggdrasil settings

Yggdrasil has no main trunk. Every universe, Earth-616 included, is a branch growing from one shared
starting point, with roots below for The Beginning. A dot's distance from the start shows when it happens,
and the faint rings mark eras and decades. The TVA floats above the tree, outside time.

`content/yggdrasil.json` decides the details:

- **branches**: timeline forks inside a universe, such as Earth-10005 splitting into A and B, or Steve's 1949 branch.
  Each one has a `when` rule that picks its events from the spreadsheet (by designation, words in the notes, year…).
- **realms**: leaves on their universe's branch (Asgard, Jotunheim…), placed at the first event that mentions them.
- **dimensions**: glowing bubbles around the events that happen in them (Quantum Realm, Dark Dimension, the TVA…).
- **incursions**: two branches crashing together. Use `"a": "Earth-616", "b": "Earth-828"` to collide two
  universes, or a `when` rule to place one at an event.

What If…? stories from the book appear on the tree by themselves, as purple twigs.

## Linking events to chapters

`content/film-chapters.json` lists which chapters retell which film or show. The site uses it to link each
spreadsheet event to the paragraph that tells it, shown as "📖 Read in the book" on Yggdrasil and the timeline.
When you add a chapter, add its film(s) there. You can fix single links by hand in `content/links.json`.

## Timeline views

The Timeline page has four views, chosen from the "View" menu:

- **Book timeline** (the default): the glowing "rift" timeline from the book's timeline pages. Click an event to
  read it. The page buttons along the top jump to each page of the book's timeline.
- **Cards** (story or release order, with book links), **Universe lanes** (one row per Earth, side by side in
  time) and **Zoomable axis** (the Big Bang to the present on one line).

**Zoom in the Book timeline** changes the *space between events*, not the text size: use − / +, the slider, or
hold Ctrl and scroll. The event in the middle of the screen stays put while you zoom.

### Editing the book timeline

Everything is in `content/book-timeline.md` (the instructions are at the top of that file). To add an event,
add a line in the right place, for example:

    earth-616 | Battle of New York | 2012

Leave the last part empty and the site finds the chapter by itself. To point it at an exact paragraph, add the
story and paragraph: `earth-616 | Battle of New York | 2012 | <chapter-name>?p=2-4`
(open a chapter, click a paragraph's link, and copy the bit after `#/read/` from the address bar).
Save, then restart `npm run dev`.

### The small timeline beside each chapter

While reading, wide screens show the chapter's events in a little timeline on the right; smaller screens get a
"⏳ Timeline" button. The event you're reading lights up, clicking one scrolls to it, and the faded ones at the
ends belong to the chapters before and after. Chapters the book timeline doesn't cover yet use the spreadsheet's
events instead.

## The timeline data

Yggdrasil and the timeline list are built from `data/MCU_Timeline_Spreadsheet.xlsx`.

## Run it on your computer

You need **Node.js** (LTS) installed. Open a terminal in this folder and run:

```bash
npm install      # first time only: downloads React, Vite and the Excel reader
npm run dev      # builds the book and starts the site at http://localhost:5173
```

Leave the terminal open while you work. Every time you save a file, the browser updates by itself.
Press `Ctrl + C` in the terminal to stop it.

## Updating the data

The spreadsheet is the master copy. After you edit it:

1. Save it over `data/MCU_Timeline_Spreadsheet.xlsx` (keep the tab name **Timeline** and the same column headings).
2. Run `npm run convert`.

That rewrites `src/data/events.json` and `src/data/meta.json`, which are what the website reads.

## Put it online (free)

1. Create a new repository on GitHub and push this folder to it.
2. On vercel.com, choose **Add New → Project**, pick the repository, and click **Deploy**.
   Vercel detects Vite automatically. Every later `git push` redeploys the site.

## How the project is laid out

```
data/                      your spreadsheet (source of truth)
scripts/convert.mjs        reads the spreadsheet and writes the JSON
scripts/transform.mjs      cleans each row: IDs, years, section headings
src/data/                  generated JSON (don't edit by hand)
content/stories/            the book: one file per chapter / What If…? story
content/book.json          saga and part titles
scripts/build-book.mjs     turns the story files into src/data/book.json
scripts/build-glossary.mjs builds the glossary and finds each entry's chapters
scripts/link-events.mjs    links spreadsheet events to the chapters that tell them
src/App.jsx                which page to show for each address (#/read, #/yggdrasil …)
src/pages/                 Home, Contents, Reader, Universes, Explorer (tree + list)
src/lib/themes.js          the book's colour scheme for every universe
src/site.css               styles for the reading site
src/lib/treeLayout.js      works out the Yggdrasil tree: trunk, branches and where each dot goes
src/components/
  YggdrasilTree.jsx        draws the tree, with zoom, drag, hover and click
  Filters.jsx              left sidebar: franchise, type, reality, jump-to list
  Timeline.jsx             the vertical timeline of event cards
  DetailPanel.jsx          right panel shown when you click an event
src/lib/universes.js       colours per franchise + which sync note applies
src/styles.css             all the styling
```

## The Yggdrasil view

- **Trunk:** the Sacred Timeline (Earth-616), from the Beginning at the roots to the latest events at the top.
- **Branches:** every other reality in the sheet's "Designation" column. A branch grows out of the trunk
  at the point in the story where that reality first appears.
- **Dots:** one per event, coloured by franchise. Hover for a summary and click for full details.
- Filters and search dim everything that doesn't match, so the matching branches and dots stand out.

To change the tree's shape, edit the numbers at the top of `src/lib/treeLayout.js`.

## How "Story order" sections work (List view)

The sheet's Timeline Order is a curated story order. Other universes, flashbacks and time travel
are slotted in where they matter to the main Earth-616 story. Section headings follow the main
Earth-616 clock, so they never jump backwards. Events that happen at a different time (for example,
Fantastic Four in the 1960s next to 2025 MCU events) are marked **time jump** and show their own
date on the card.

---

Fan project for learning purposes. Not affiliated with Marvel or Disney.

## The Marvel Rivals story (`#/rivals`)

A separate saga from the book, with its own page (Rivals in the menu) and its own reading order.

- The episodes are in `content/rivals/` (`01-let-there-be-rivals.md`, …), in the same format as the book's stories,
  with `type: rivals`, a `tagline:` and a `banner:` picture. To add an episode, copy one, give it the next number,
  and restart `npm run dev`.
- Lines starting with `Galacta:` are the host's comments and get their own highlighted box.
- The pictures are original illustrations in `public/images/rivals/` (`ep01.svg` is a banner, `ep01-b.svg` the picture
  inside the episode). You can swap any of them for your own picture
  with the layout editor, exactly like in the book.


## Following a character, and the three glossaries

- The glossary has a **Main story / What If…? / Marvel Rivals** switch at the top. Marvel Rivals has its own entries (in the glossary files, marked `universe: rivals`), kept apart from the book's.
- Every entry page has **Read <name>’s story** buttons. They open `#/follow/<entry>`: every passage that entry appears in, in reading order, with the name highlighted. Click a passage to jump to that spot in the chapter.

## More pictures in Illustrations mode

- Every place and object in the glossary has its own illustration (`public/images/art/gl/<entry>.svg`).
- In a chapter, the first time an important place or object comes up, its illustration appears beside the text. The story's main characters get their card the first time they appear. These are added while the page is shown; nothing is written into the story files.

## "Based on": the films and shows behind each story

Each story file has a `source:` line in its header listing what it retells, separated by semicolons, e.g.
`source: Daredevil, Season 2; Luke Cage, Season 1; The Defenders (2017)`. It appears at the top right of the story. Edit the line to change it.

## Pictures

The site only uses pictures drawn for it: story banners and scenes (`public/images/art/`), places and objects (`public/images/art/gl/`) and the Rivals art (`public/images/rivals/`). Pictures from the internet were removed; a copy of the story files from before that is in `content/.backups/before-removing-pictures/`.

Characters are shown as cards with a symbol, their initials and their universe's colours, never a likeness.

Each glossary entry links to its page on a Marvel fan wiki (Marvel Cinematic Universe Wiki, X-Men Movies Wiki, Marvel Rivals Wiki or the Marvel Database). If a link goes to the wrong page, add a `wiki:` line with the right address to that entry in `content/glossary/*.md`.

## Finding names that aren't in the glossary yet

Run `npm run missing`. It lists every capitalised name that appears at least twice in the stories but has no glossary entry, with how often it appears and the first story it is in. Most of the list will be places, words at the start of sentences and other noise; skim it for real characters and add them to `content/glossary/characters.md`. `npm run missing -- 1` also shows names that appear only once.

## The plan for the rest of the book

The chapters still to be written are listed under each Part in `content/book.json` (the `upcoming` lists), with the films and shows each one covers. They appear on the Read page as dashed "Coming soon" rows. When a chapter is written and added to `content/stories`, remove it from `upcoming`.

## Members of groups and species
Open any group or species in the glossary (X-Men, Avengers, Kree, Mutants…) to see everyone in it as a grid of cards. A character's own page shows the groups they belong to under "Member of".

The lists live in `content/glossary/groups.md`, on a `members:` line under each group:

```
## X-Men
universe: earth-10005, earth-10005-a, earth-10005-b
members: Charles Xavier (founder), Hank McCoy, Jean Grey, Kitty Pryde
```

- Anything in brackets is a short note shown under the name.
- Names that already have a glossary entry link to it. Others show greyed out as "not in the glossary yet".
- Add `kind: species` to mark a species instead of a team.

## Reference material
`reference/` holds the timeline spreadsheet, the PDFs and charts, and the video transcripts the book is checked against. The website doesn't use them.

`reference/timeline-crosscheck.md` lists what from the spreadsheet is still missing from the book.

## The checklist: events the book still has to include
`content/checklist.md` lists every event from the timeline spreadsheet that the book still needs. Each line says which chapter it belongs in and a few words to look for:

```
- [ ] Davos and Danny at K'un-Lun (2003–16) | chapter: 46 | check: Davos
```

- `npm run book` checks the list every time. It prints how many events are done and warns about any chapter you've written that is missing one.
- `npm run checklist` prints the whole list: done, waiting, not placed yet, and missed.
- While you run `npm run dev`, each "Coming soon" chapter on the Read page shows the events it still needs. Only you see this; the published site doesn't.
- Put `chapter: ?` if you haven't decided where something goes. Tick `[x]` to mark an event done or dropped.

## X-Men timeline: 10005 A, B, B.1 and B.2
- **A**, the original timeline: *Origins: Wolverine* (Weapon X, 1979), the trilogy, *The Wolverine*, and the 2023 Sentinel war.
- **B**, the revised timeline after 1973: *Apocalypse*, *Dark Phoenix*, *Deadpool*, *The New Mutants*, *Deadpool 2*.
- After Deadpool 2, B splits:
  - **B.1**: the happy school ending, *Logan* (2029), *Deadpool & Wolverine*.
  - **B.2**: Firefist's future (2054), which Cable comes back from.

## X-Men ’97 (a side story, like Marvel Rivals)
`content/xmen97/` tells X-Men: The Animated Series (1992–97) and X-Men ’97 in 18 episodes (1–12 the original series, 13–18 X-Men ’97). It is set in **Earth-92131** and has its own page, `#/xmen97`, and its own tab in the glossary.
- Episode files work like the Rivals ones: front matter (`type: xmen97`, `number`, `title`, `tagline`, `time`, `banner`, `cast`, `source`), then a `::: earth-92131` block.
- To add an episode, add a new numbered file.
- Glossary entries for this world end in "(Earth-92131)" so they don't mix with the film versions.

Marvel Rivals and X-Men ’97 are no longer in the top menu. Both are on the Home page, under the three books, as "Side stories".

## Reading only one universe
Add `?only=earth-10005` to any chapter's address, or use one of these links:
- on the Universes page: "Read only Earth-10005, start to finish";
- on the Read page: pick a universe, then click "Read only … start to finish".

Every other universe is hidden, and Next and Previous jump to the next chapter that has that universe in it. Earth-10005 includes its A, B, B.1 and B.2 lines. Earth-616 includes the S.H.I.E.L.D. branch.

## Variant teams
Teams from different universes are separate glossary entries, each with its own members: Fantastic Four (Earth-828) and (Earth-121698); X-Men (Earth-10005) and (Earth-92131); The Hand (Earth-616) and (Earth-701306). Earth-26320 also has the Nightstalkers and the Bloodpack.

## Putting the site online
1. Run `npm run build`. This makes a `dist` folder with the finished website.
2. Upload `dist` to a free host:
   - **Netlify**: drag the `dist` folder onto https://app.netlify.com/drop
   - **GitHub Pages**: put the project on GitHub. `.github/workflows/deploy.yml` then builds and publishes the site by itself every time you push (one-time setup: Settings → Pages → Source: GitHub Actions).
3. Share the link the host gives you.

The `reference` folder, the checklist and the layout editor are not included in `dist`, so visitors never see them.

## The look
The site's calm, modern look (dark surfaces, thin borders, one font, the universe colours as accents) is the last block of `src/site.css`, starting at "FINISHED LOOK". To get the old, more colourful look back, delete that block. A copy of the old file is in `content/.backups/site-before-clean-look.css`.

## Claude's writing in Word
`drafts/Claude's writing - MCU A Retelling.docx` collects everything Claude has written for the site, so you can read and check it in Word:
- Part 1: the events added to chapters you had already written.
- Part 2: X-Men ’97.
- Part 3: Marvel Rivals.
- Part 4: new chapters, added as they're written.
