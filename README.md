# License Plate Generator

A Next.js application for generating EU license plates as PNG images – optimized for Tesla's license plate display feature.

**🌐 [Try it live](https://license-plate.niklas.top)**

![License Plate Generator](.github/image.png)

## Features

### 🌍 Multi-Country Support
- **27 EU Countries**: Generate plates for all EU member states
- **Country-specific styling**: Automatic colors/formats per country (yellow for NL/LU/CY, red text for Belgium, etc.)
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
- **Plate Styles**: Normal, 3D Black (matte/glossy), 3D Carbon (matte/glossy)
- **Plate Types**: Normal or Personalized (Swedish plates only)
- **Custom Colors**: Configurable font and background colors
- **EuroPlate Font**: Authentic appearance with FE-Schrift typeface

### 📥 Export
- **PNG Export**: Optimized at 420×100-200px for Tesla's license plate display
- **URL State**: Shareable configuration via URL hash

### 🖥️ CLI
Generate license plate PNGs from the command line — no browser required (uses Puppeteer under the hood).

```bash
# Single plate
license-plate-gen -c D --city-code M --letters AB --numbers 1234 -o german.png

# Batch mode
license-plate-gen --batch plates.json --outdir ./output

# Output as base64
license-plate-gen -c NL --text "AB-123-C" --base64
```

Supports all the same options as the web app: country, style, colors, scale, and more. Run `license-plate-gen --help` for the full list.

**Batch mode** accepts a JSON file with an array of plates to generate at once:
```json
[
  { "filename": "german.png", "config": { "country": "D", "cityCode": "M", "letters": "AB", "numbers": "1234" } },
  { "filename": "dutch.png", "config": { "country": "NL", "plateText": "AB-123-C" } },
  { "filename": "uk.png", "scale": 5, "config": { "country": "GB", "plateText": "AB12 CDE", "showUKFlag": true } }
]
```

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **UI**: React 19 with Tailwind CSS 4
- **Screenshot**: modern-screenshot for cross-browser PNG export
- **CLI**: Node.js with Puppeteer for headless rendering
- **Font**: EuroPlate TTF (FE-Schrift), TRATEX (closest publicly available match for Swedish plates)

## Getting Started

### Prerequisites

- Node.js 20+ installed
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

### CLI Usage

The CLI requires the web app to be built first (it serves the static export locally):

```bash
# Build the web app + CLI
npm run build
npm run build:cli

# Generate a plate
node out-cli/index.js -c D --city-code M --letters AB --numbers 1234 -o plate.png
```

Or install globally via npm:
```bash
npm install -g license-plate-gen
license-plate-gen --help
```

## License

[PolyForm Noncommercial 1.0.0](LICENSE) – Free for personal use, no commercial redistribution.
