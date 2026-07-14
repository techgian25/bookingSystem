# VenueFlow Next.js App

Production-ready venue onboarding UI built with React, Next.js App Router, TypeScript, and Tailwind CSS.

## Implementation Plan

1. Build a Next.js 15+ App Router project with TypeScript, Tailwind CSS, ESLint, and reusable React components.
2. Recreate the provided UI screens: top navigation, left setup stepper, basic venue form, sports pricing table, member discount panel, and add-slots modal.
3. Add responsive behavior for desktop, tablet, and mobile with a mobile step selector replacing the desktop sidebar.
4. Keep data static and modular so it can later be replaced by API calls without changing the UI structure.
5. Add local SVG assets for the venue thumbnails and map so the app runs without external image dependencies.

## Screens

- Home page: `/`
- Create Venue flow: `/create-venue`
- Book Venue page: `/book-venue`
- Login page: `/login`

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
npm run start
```

## Lint

```bash
npm run lint
```

## Folder Structure

```text
.
├── app
│   ├── book-venue
│   │   └── page.tsx
│   ├── create-venue
│   │   └── page.tsx
│   ├── login
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components
│   ├── layout
│   │   └── site-header.tsx
│   ├── ui
│   │   ├── button.tsx
│   │   └── form-card.tsx
│   └── venue
│       └── venue-wizard.tsx
├── data
│   └── venue-data.ts
├── lib
│   └── utils.ts
├── public
│   └── images
│       ├── map.svg
│       ├── venue-badminton.svg
│       ├── venue-cricket.svg
│       ├── venue-field.svg
│       └── venue-football.svg
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```
