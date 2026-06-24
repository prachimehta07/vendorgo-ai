<div align="center">

# VendorGo AI

### AI-Powered Street Vendor Discovery & Food Waste Reduction

**Connecting urban customers with nearby fruit and vegetable vendors — live location, real inventory, zero food waste.**

![Made with React](https://img.shields.io/badge/React-19-blue?logo=react)
![Powered by Gemini](https://img.shields.io/badge/AI-Gemini%202.0%20Flash-orange?logo=google)
![Maps](https://img.shields.io/badge/Maps-OpenStreetMap-green)
![Database](https://img.shields.io/badge/Database-Supabase-teal?logo=supabase)

</div>

---

## The Problem

Every day, millions of street vendors in Indian cities sell fresh fruits 
and vegetables with zero digital presence. Customers walk to carts that 
have already packed up or sold out. Vendors sit with unsold stock that 
will spoil overnight. There is no affordable tool built for this segment.

**The result:** wasted customer time, wasted food, lost vendor income.

---

## The Solution

VendorGo AI is a mobile-first platform that puts street vendors on the map — literally.

| For Vendors | For Customers |
|---|---|
| Share live cart location | See live vendor carts on a map |
| List today's inventory & prices | Search for specific produce |
| Get AI seasonal stocking advice | Compare prices across vendors |
| AI food waste reduction plan | Send purchase intent to vendor |
| Track customer requests | View real-time stock updates |

---

## AI Features

**Seasonal Demand Forecasting**
Vendors ask: *"What should I stock this week?"*
Gemini AI analyzes the city, month, and local festival calendar to recommend high-demand produce.

**Food Waste Reduction**
Vendors enter unsold stock at end of day.
AI suggests: discount pricing, bundle deals, nearby restaurant bulk sales, donation channels.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TanStack Router, Tailwind CSS v4 |
| UI Components | shadcn/ui |
| Backend & Auth | Supabase (PostgreSQL + Row Level Security) |
| Maps | OpenStreetMap + React-Leaflet (free, no API key) |
| AI | Google Gemini 2.0 Flash |
| Build Tool | Vite 6 |

---

## Running Locally

### Prerequisites
- Node.js 18+ 
- A free [Supabase](https://supabase.com) account
- A free [Gemini API key](https://aistudio.google.com/app/apikey) (optional)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR-USERNAME/vendorgo-ai.git
cd vendorgo-ai
```

### 2. Set up Supabase

- Create a new project at https://supabase.com
- Go to **SQL Editor** and run both files from `supabase/migrations/` in order
- Go to **Authentication → Providers → Email** and turn OFF "Confirm email"

### 3. Configure environment variables
```bash
cp .env.example .env
```

Fill in your `.env`:
VITE_SUPABASE_URL=https://your-project.supabase.co

VITE_SUPABASE_ANON_KEY=your-anon-key

VITE_GEMINI_API_KEY=your-gemini-key   # optional

Get your Supabase keys from: **Project Settings → API**

### 4. Install and run
```bash
npm install
npm run dev
```

Open **http://localhost:5173**

Use the **"Customer demo"** or **"Vendor demo"** buttons for instant access.

---

## Screenshots
Just to know that this exists.
<img width="1207" height="671" alt="Screenshot 2026-06-24 195046" src="https://github.com/user-attachments/assets/1b2154a0-1ccd-4fe1-994a-c5467c3f5bb2" />
<img width="1517" height="757" alt="Screenshot 2026-06-24 181446" src="https://github.com/user-attachments/assets/ef9753e9-c0aa-4020-bb0a-a40f661913e4" />




---

## Project Structure
src/

├── routes/

│   ├── index.tsx              # Landing page

│   ├── auth.tsx               # Sign up / Sign in

│   ├── home.tsx               # Customer: vendor discovery

│   ├── map.tsx                # Customer: live map

│   ├── vendor.index.tsx       # Vendor: dashboard

│   ├── vendor.inventory.tsx   # Vendor: manage stock

│   ├── vendor.insights.tsx    # Vendor: AI recommendations

│   ├── vendor.$id.tsx         # Customer: vendor detail

│   └── onboarding.vendor.tsx  # Vendor setup

├── lib/

│   ├── ai.ts                  # Gemini AI integration

│   ├── auth.tsx               # Auth hooks

│   └── geo.ts                 # Geolocation helpers

└── integrations/supabase/

├── client.ts              # Supabase client

└── types.ts               # Auto-generated DB types
supabase/migrations/           # PostgreSQL schema

---

## SDG Alignment

| Goal | How |
|---|---|
| **SDG 12** Responsible Consumption | AI reduces daily produce waste at street vendor level |
| **SDG 11** Sustainable Cities | Digitizes informal urban commerce |
| **SDG 8** Decent Work | Increases vendor income and efficiency |
| **SDG 2** Zero Hunger | Connects surplus stock to donation channels |

---

## Roadmap

- [ ] Mobile app (React Native)
- [ ] WhatsApp notifications for vendors
- [ ] Vendor credit score for microfinance access
- [ ] Bulk buying coordination between vendors
- [ ] Multi-language support (Hindi, Gujarati, Marathi)

This prototype validates the feasibility of the solution. With further development, VendorGo AI can evolve into a city-scale platform connecting millions of street vendors and customers while reducing food waste across urban communities.
---

## 📄 License

MIT — free to use, modify, and distribute.
