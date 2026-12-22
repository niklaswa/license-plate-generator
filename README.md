# License Plate Generator

A Next.js application for generating European license plates as PNG images – optimized for Tesla's license plate display feature.

**🌐 [Try it live](https://license-plate.niklas.top)**

![License Plate Generator](.github/image.png)

## Features

### 🌍 Multi-Country Support
- **31 Countries**: All EU member states plus Liechtenstein, Norway, Switzerland and the United Kingdom
- **Country-specific styling**: Automatic colors/formats per country (yellow for the Netherlands and Luxembourg, red text for Belgium, etc.), based on the plates on Wikipedia
- **Right-side bands**: Support for French, Italian, and Portuguese regional codes
- **Swedish Plates**: Special support with Normal/Personalized types and Tratex font (closest publicly available match)

### 🇩🇪 German Plates (Full Support)
- **State Plakette (Landeswappen)**: All 16 German states with authentic coat of arms
- **HU Plakette**: TÜV/HU inspection sticker with configurable year and month
- **Seasonal Plates (Saisonkennzeichen)**: Configure start/end months
- **Special Plates**: Electric (E), Historic (H), and Bundeswehr (Y) plates
- **City names**: Custom city text on the state plakette

### 🇸🇪 Swedish Plates
- **Plate Types**: Choose between Normal and Personalized plates
- **Normal Plates**: 6-character format (e.g., "ABC123") with automatic spacing ("ABC 123")
- **Personalized Plates**: Up to 7 characters of custom text
- **TRATEX Font**: Closest publicly available match to authentic Swedish license plate typography
- **Thin Spacing**: Subtle gap between letters and numbers for normal plates

### 🇦🇹 Austrian Plates
- All 9 Bundesländer with coat of arms
- Authentic red-stripe design

### 🇭🇷 Croatian Plates
- National coat of arms support
- Authentic red-blue-stripes design

### 🇭🇺🇸🇰 Hungarian & Slovak Plates
- National coat of arms support

### 🎨 Customization Options
- **Plate Width**: Standard (520mm) or compact
- **Plate Styles**: Normal, Acrylic, 3D Black (matte/glossy), 3D Carbon (matte/glossy), lit with embossing, reflections and shadows
- **Extra Effects**: Scratches, dirt, dead bugs, bird droppings, raindrops, snow and an autumn leaf, combinable with every style
- **Plate Types**: Normal or Personalized (Swedish plates only)
- **Custom Colors**: Configurable font and background colors
- **EuroPlate Font**: Authentic appearance with FE-Schrift typeface

### 📥 Export
- **PNG Export**: Optimized at 420×100-200px for Tesla's license plate display
- **URL State**: Shareable configuration via URL hash

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **UI**: React 19 with Tailwind CSS 4
- **Rendering**: Canvas 2D for preview, thumbnails and PNG export, with lighting and effects calculated in a web worker
- **Tests**: Vitest
- **Font**: EuroPlate TTF (FE-Schrift), TRATEX (closest publicly available match for Swedish plates)

## Getting Started

### Prerequisites

- Node.js 20.9+ installed
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

### Checks

```bash
npm test
npm run lint
```

## Project Structure

- `src/lib/plate`: countries, plate settings and the URL format
- `src/lib/render`: drawing (`renderPlate.ts`), materials (`materials.ts`) and effects (`effects/`)
- `src/components`: the user interface
- `src/i18n`: translations; every language has its own page, English at `/` and the others at `/de/`, `/fr/` and so on

To add a country, add its code to `types.ts` and an entry to `countries.ts`.

To add a language, add it to `languages.ts`, its texts to `locales/` and `index.ts`, and a 1200×630 px preview image to `public/og`.

## License

[PolyForm Noncommercial 1.0.0](LICENSE) – Free for personal use, no commercial redistribution.
