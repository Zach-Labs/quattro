# quattro

Personal AP Spanish Language and Culture prep app. Target score: **4**.
Built to mirror real AP exam formats (interpretive reading, audio,
free-response writing/speaking) instead of vocabulary drills.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- (More to come as modules grow.)

## Run it

```bash
npm install        # one-time: pulls React, Vite, Tailwind, etc.
npm run dev        # local dev server with hot reload (http://localhost:5173)
npm run build      # production build into dist/
npm run preview    # serve the built dist/ locally
npm run lint       # oxlint
```

## On a different machine

```bash
# install once per machine:
brew install node git

# then for this project:
git clone https://github.com/zach568/quattro.git
cd quattro
npm install
npm run dev
```

## Project layout

```
.
├── src/
│   ├── App.tsx           # landing + module grid
│   ├── main.tsx          # React root
│   └── index.css         # Tailwind + theme
├── docs/                 # research notes (exam format, sources)
├── index.html
├── vite.config.ts
└── package.json
```

## Status

Day 0 — landing page only. Practice modules planned:

- Interpretive Reading (print MCQ)
- Interpretive Listening (audio + print MCQ)
- Email Reply (interpersonal writing)
- Argumentative Essay (presentational writing, 3 sources)
- Simulated Conversation (interpersonal speaking)
- Cultural Comparison (presentational speaking)
