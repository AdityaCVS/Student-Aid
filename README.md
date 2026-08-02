# Student Aid

Student Aid is a full-stack, second-hand marketplace designed specifically for college students to securely buy and sell items (books, cycles, electronics, etc.) within their campus community. 

Built with modern web technologies, the platform ensures trust and safety by keeping transactions within a verified student network.

## 🚀 Tech Stack

### Frontend
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

### Backend
- **Framework**: Node.js + Express
- **Real-Time Communication**: Socket.io (Upcoming)
- **Image Uploads**: Cloudinary + Multer
- **Security & Logging**: Helmet, CORS, Morgan

### Database & Auth
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (Password Verification)
- **Security**: Row Level Security (RLS) enabled on all tables
- **Caching**: Upstash Redis (Upcoming)

## ✨ Core Features

- **Secure Authentication**: Students can sign up and log in securely. Authentication state is handled entirely via Supabase JWTs.
- **Listings Management (CRUD)**: Students can create, edit, delete, and view product listings.
- **Image Uploads**: Smooth integration with Cloudinary for fast and secure image hosting (up to 5 images per listing).
- **Search & Filter**: Browse items efficiently by category, price, and search keywords.
- **Row Level Security (RLS)**: Strict database policies ensure users can only modify or delete their own listings.
- **Real-Time Chat (In Progress)**: Secure buyer-to-seller messaging using Socket.io.
- **Trust Score System (In Progress)**: A rating flow after completed transactions to calculate and display user trust scores.

## 🤖 Upcoming AI Features

To make the marketplace smarter and more user-friendly, the following AI integrations are planned using free, high-performance cloud LLM APIs (like OpenRouter & Google Gemini):

- **Smart Listing Description Generator**: Automatically generate polished, appealing listing descriptions based on basic item details and a photo.
- **AI-Powered Price Suggestion**: Suggest a fair resale price when a user lists an item by analyzing the item's details and condition.
- **Image-based Category Detection**: Automatically select the correct category (Electronics, Books, etc.) and estimate condition directly from the uploaded photo using a Vision API.
- **Semantic Search**: Upgrade from basic keyword matching to vector-based semantic search (via Supabase `pgvector`), allowing users to find what they need even if they use different terminology (e.g., searching "cheap laptop" finds "budget computer").
- **Chat Moderation & Scam Detection**: Automatically flag potential scams (like "pay me outside the app") and suspicious links in real-time to keep the community safe.

## 📂 Project Structure

```text
campus-marketplace/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Reusable UI elements (Navbar, ListingCard, etc.)
│   │   ├── context/     # Global state (AuthContext)
│   │   ├── lib/         # Axios instance & Supabase client configurations
│   │   ├── pages/       # Route components (Home, Login, CreateListing, etc.)
│   │   └── utils/       # Helper functions and constants
│   └── package.json
├── server/              # Express backend
│   ├── lib/             # Cloudinary & Supabase server-side clients
│   ├── middleware/      # Auth validation (JWT) & Multer upload middleware
│   ├── routes/          # API route handlers (auth, listings, chat, ratings)
│   └── index.js         # Entry point & Server setup
└── supabase_setup.sql   # SQL schema and RLS policies for the database
```

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (v18+)
- A Supabase Project
- A Cloudinary Account

### 1. Clone the repository
```bash
git clone https://github.com/AdityaCVS/Student-Aid.git
cd Student-Aid
```

### 2. Setup the Backend
```bash
cd server
npm install
```
Create a `.env` file in the `/server` directory:
```env
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```
Run the development server:
```bash
npm run dev
```

### 3. Setup the Frontend
```bash
cd ../client
npm install
```
Create a `.env` file in the `/client` directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_BASE_URL=http://localhost:5000/api
```
Run the Vite development server:
```bash
npm run dev
```

### 4. Database Setup
Go to your Supabase Dashboard -> SQL Editor, and execute the SQL queries found in `supabase_setup.sql` to initialize your tables, Row Level Security policies, and triggers. Make sure to run the following after creating the tables:
```sql
GRANT ALL ON TABLE public.profiles TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.listings TO anon, authenticated, service_role;
```

## 📄 License
This project is proprietary and built for Student Aid.
