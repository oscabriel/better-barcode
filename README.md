# Better Barcode

A dead-simple, powerful barcode generator app built with RedwoodSDK and Cloudflare.

## Features

- **Generate** crisp, scannable barcodes from text/numbers
- **Encode** text into barcode-compatible formats
- **Decode** barcodes from uploaded images
- **Save** all barcodes to your user history
- **Share** barcodes with unique shareable links

## Supported Formats

- CODE128 (alphanumeric)
- EAN13 (retail products)
- EAN8
- UPC
- CODE39
- ITF14
- MSI
- Pharmacode

## Tech Stack

- **Framework**: RedwoodSDK (React Server Components)
- **Runtime**: Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **ORM**: Drizzle
- **Auth**: Better-auth
- **Barcode Generation**: jsbarcode + xmldom
- **Barcode Decoding**: @zxing/browser
- **UI**: Tailwind CSS + shadcn/ui

## Getting Started

1. Install dependencies:
```bash
bun install
```

2. Set up environment variables (see `.env.example`)

3. Run database migrations:
```bash
bun db:migrate
```

4. Start development server:
```bash
bun dev
```

5. Deploy to Cloudflare:
```bash
bun deploy
```

## Project Structure

```
src/
├── app/
│   ├── pages/
│   │   └── barcode/        # Barcode generator pages & components
│   ├── components/         # Shared UI components
│   └── layouts/            # App layouts
├── db/
│   ├── schema/             # Database schemas
│   └── migrations/         # Database migrations
├── lib/
│   └── validators/         # Zod validation schemas
└── middleware/             # Auth & routing middleware
```

## License

MIT
