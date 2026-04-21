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
- **Plate Font Type**: Auto by country or manual override (FE-Schrift, DIN 1451, Tratex, Charles Wright, etc.)
- **Custom Colors**: Configurable font and background colors
- **EuroPlate Font**: Authentic appearance with FE-Schrift typeface

### 📥 Export
- **PNG Export**: Optimized at 420×100-200px for Tesla's license plate display
- **URL State**: Shareable configuration via URL hash

## Technology Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **UI**: React 19 with Tailwind CSS 4
- **Screenshot**: modern-screenshot for cross-browser PNG export
- **Font**: EuroPlate TTF (FE-Schrift), TRATEX (closest publicly available match for Swedish plates)

## Official Plate Font Mapping (Best Effort)

The app now includes a country-by-country font registry in `src/lib/plateFonts.ts`.

- **Official + widely documented**:
  - Germany (`D`): FE-Schrift
  - UK (`GB`): Charles Wright 2001
  - Sweden (`S`): Official Transportstyrelsen alphabet (fallback: Tratex)
- **DIN-like national standards** (fallback in app: DIN 1451 family):
  - Austria, Czechia, Switzerland, Croatia, Hungary, Slovakia, Denmark, Finland, Estonia, Latvia, Lithuania, Luxembourg, Malta, Netherlands, Poland, Portugal, Romania, Slovenia, Spain, Italy, Ireland, Norway, Liechtenstein
- **Government-defined national alphabets without a public official font file** (fallback in app: FE-Schrift/DIN-like depending on country):
  - Belgium, Bulgaria, Cyprus, France, Greece

Many registration authorities define character geometry in legal/technical documents but do not ship an official desktop font. For these countries, the app uses the closest available public typeface as a visual approximation.

## Getting Started

### Prerequisites

- Node.js 18+ installed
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

## License

[PolyForm Noncommercial 1.0.0](LICENSE) – Free for personal use, no commercial redistribution.
