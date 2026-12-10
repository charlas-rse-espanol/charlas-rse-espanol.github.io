# Charlas RSE en español

Website for the monthly tech talk series showcasing Research Software Engineers across the Spanish-speaking world.

**Live site**: [charlas-rse-espanol.github.io](https://charlas-rse-espanol.github.io)


## Getting started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/charlas-rse-espanol/charlas-rse-espanol.github.io.git
cd charlas-rse-espanol.github.io

# Install dependencies
npm install
```

### Development

```bash
# Start development server at `http://localhost:4321`
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

```

## Updating content

Speaker content lives as JSON under `src/data/`; `src/config.ts` holds the site-level
settings (title, about text, organizers, accent colour).

```
src/data/
├── next-speaker.json          # the upcoming session
├── next-speaker.schema.json   # documents every field of the above
└── sessions/
    ├── 20260810.json          # one file per past session, named YYYYMMDD
    └── ...
```

Dates are always stored as ISO `YYYY-MM-DD` and formatted for display automatically —
`"10 de agosto de 2026"` in the archive, `"Monday 10th August 2026"` for the next session.
Never write a display date by hand.

### After a talk: `/post-talk-update`

In [Claude Code](https://claude.ai/code), run:

```
/post-talk-update [slides-url]
```

It does the following:
* archives the session that just happened (with a "View slides" button if you pass a URL),
* suggests `skills` tags for it, 
* prefills the next speaker from their planning issue in
[charlas-automation](https://github.com/charlas-rse-espanol/charlas-automation) (needs an
authenticated `gh`), and 
* opens a **draft** PR with the dev server running.

Then you can review the two content files, push any fixes to the PR branch, and mark the PR as ready.

Without Claude Code, you can run part of this workflow manually with `npm run post-talk -- [slides-url]` to archive the old next speaker section. Then you can edit the files by hand.

### Editing the next speaker

`src/data/next-speaker.json` renders differently depending on which fields it has:

| Fields present | What is rendered |
| --- | --- |
| `name`, `affiliation`, `date` | a "Save the date" message |
| ...plus `title`, `abstract`, `bio`, `time`, `location`, `calendarLink` | the full session card |
| `message` on its own | that custom message |
| `{}` | "No session currently scheduled" |

Keep the `$schema` line: it is what makes your editor document the file as you edit it.
Hover over the opening `{` and you get the shapes above; hover over any field name and you
get what it does, what it looks like, and whether it survives archiving. It also
autocompletes field names and flags misspelt ones.

Write links in markdown style, e.g.: `[rOpenSci](https://ropensci.org)`.

### Updating other content

Edit these in `src/config.ts`: `aboutMe`, `callForSpeakers`, `organizers`, `accentColor`.

## Security

All HTML content in `src/config.ts` and `src/data/` is automatically sanitized using DOMPurify before being rendered on the website. This prevents Cross-Site Scripting (XSS) attacks and ensures website security.

The site uses a `<SafeHtml>` component that enforces sanitization at the framework level. Direct use of Astro's `set:html` directive should be avoided throughout the codebase.

**Allowed HTML tags**: `a`, `span`, `div`, `br`, `ul`, `li`, `strong`, `em`, `i`, `p`  
**Allowed attributes**: `href`, `target`, `rel`, `style`, `class`

## Tech stack

- **[Astro](https://astro.build/)** - Static site generator
- **[Tailwind CSS v4](https://tailwindcss.com/)** - Utility-first CSS framework
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe configuration
- **[DOMPurify](https://github.com/cure53/DOMPurify)** - HTML sanitization library
- **[Tabler Icons](https://tabler.io/icons)** - Icon library


## Deployment

The site is automatically deployed to GitHub Pages when changes are pushed to the `gh-pages` branch.

### Manual deployment

```bash
# Build the site
npm run build

# The built site will be in the dist/ directory
```


## License

BSD 3-Clause License - see [LICENSE.md](LICENSE.md)

This project was originally based on the [DevPortfolio](https://github.com/RyanFitzgerald/devportfolio) template by Ryan Fitzgerald.
