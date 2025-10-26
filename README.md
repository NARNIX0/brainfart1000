# BrainFart - The World's Worst Idea Generator

A chaotic creativity machine for founders who've run out of good ideas. Generate hilariously bad startup concepts that are so dumb... they might just work.

## Features

- **Three Modes**: Playful, Serious, and Absurd idea generation
- **Interactive UI**: Modern design with smooth animations
- **Save Ideas**: Store your favourite terrible ideas in localStorage
- **Responsive**: Works perfectly on desktop and mobile
- **Playful Illustrations**: Custom SVG graphics for each idea

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Design System

### Colors
- **Background**: Deep forest green (#0E3A34) with radial gradient
- **Cream**: #F2F0D9 (cards, pills)
- **Lime**: #E6F77F (accents, highlights)
- **Butter**: #F5E8A8 (buttons)
- **Dark**: #0F1A16 (text)

### Typography
- **Display**: Space Grotesk (700-800 weight)
- **Body**: Inter (400-700 weight)

### Components
- Pills with 999px border-radius
- Cards with 24-28px border-radius
- Soft shadows and smooth transitions
- Responsive grid layouts

## Idea Banks

The app includes three curated idea banks:

- **Playful**: Light-hearted, fun concepts
- **Serious**: More practical but still quirky ideas  
- **Absurd**: Completely ridiculous but creative concepts

## Local Storage

Ideas are saved to localStorage under the key `bf_saved` with a maximum of 50 saved items. Each saved idea includes:
- Name and pitch
- Timestamp
- Mode when generated

## Build for Production

```bash
npm run build
```

This builds the app for production to the `build` folder.
