# Diyorbek Xojimurodov: portfolio

React, TypeScript, Vite and Tailwind CSS, with the playable GESTURE game.

## Run it (Node 22.6 or newer)

    npm install
    npm run dev       # local development
    npm test          # game logic tests
    npm run build     # production site in dist/
    npm run preview   # check the production build

## Set your email (before building)

Copy `.env.example` to `.env.local`, then put your public email address after
`VITE_CONTACT_EMAIL=`. Until then, the Email row reads "Address not set yet".
On a host such as Vercel or Netlify, add the same variable in the project settings.
The address will be visible to visitors on the published site.

## Deploy

Upload `dist/` to a static host. The camera needs HTTPS (localhost also works).
The build assumes the site is at the domain root. For a subpath such as GitHub
project pages, set `base` in `vite.config.ts` and update the favicon path.

## Hand-tracking model

The MediaPipe runtime is served from this site. The model is downloaded from
Google's official URL when a visitor presses Start Game. To self-host it, save
`hand_landmarker.task` in `public/` and add
`VITE_HAND_MODEL_URL=/hand_landmarker.task` to `.env.local`.
Camera frames are processed in the browser and are not uploaded or stored.

## Where to edit

- `src/sections/`: page sections and text
- `src/data.ts`: navigation and tech stack
- `src/index.css`: colours and glass styles
- `src/game/engine.ts`: difficulty, lives and scoring
- `src/game/GestureGame.tsx`: game interface and camera flow
# my-portfolio
