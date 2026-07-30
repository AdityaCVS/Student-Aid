-- =============================================================================
-- Student Aid — Supabase Setup SQL
-- Run this entire file in: Supabase Dashboard → SQL Editor → New Query
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. PROFILES TABLE
--    One row per user, linked to auth.users via the same UUID primary key.
--    Custom columns live here (name, college_domain, trust_score, etc.)
-- -----------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id             uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email          text        NOT NULL UNIQUE,
  name           text,                              -- nullable: filled in later
  college_domain text        NOT NULL,              -- e.g. "vit.ac.in"
  avatar_url     text,                              -- Cloudinary URL (Step 6)
  bio            text,                              -- short seller description
  trust_score    numeric     NOT NULL DEFAULT 0,    -- 0-5, updated by ratings
  total_ratings  integer     NOT NULL DEFAULT 0,    -- denominator for avg calc
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 2. ROW LEVEL SECURITY
--    Must be enabled or ALL reads/writes will be blocked for non-service clients
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Any logged-in user can READ any profile (needed for seller info on listings)
CREATE POLICY "Profiles viewable by authenticated users"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Users can only UPDATE their own row
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- 3. TRIGGER: auto-create a profile row when a new auth user is created
--    Fires AFTER INSERT on auth.users — extracts college_domain from email
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER                                   -- run as postgres superuser
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, college_domain)
  VALUES (
    NEW.id,
    NEW.email,
    split_part(NEW.email, '@', 2)                  -- "abc@vit.ac.in" → "vit.ac.in"
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. TRIGGER: auto-update `updated_at` whenever a profile row is modified
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- Done! Verify by running: SELECT * FROM public.profiles; (should be empty)
-- =============================================================================

-- =============================================================================
-- 5. LISTINGS TABLE (Step 4)
--    Each row is one item posted for sale by a seller.
--    image_urls is a PostgreSQL text array storing Cloudinary HTTPS URLs.
-- =============================================================================
CREATE TABLE public.listings (
  id           uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id    uuid          NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title        text          NOT NULL,
  description  text,
  category     text          NOT NULL CHECK (category IN (
                 'Books', 'Electronics', 'Clothing',
                 'Cycles & Vehicles', 'Sports', 'Furniture',
                 'Stationery', 'Others'
               )),
  price        numeric(10,2) NOT NULL CHECK (price >= 0),
  condition    text          NOT NULL CHECK (condition IN (
                 'New', 'Like New', 'Good', 'Fair', 'Poor'
               )),
  status       text          NOT NULL DEFAULT 'Available' CHECK (status IN (
                 'Available', 'Sold'
               )),
  image_urls   text[]        NOT NULL DEFAULT '{}',
  created_at   timestamptz   NOT NULL DEFAULT now(),
  updated_at   timestamptz   NOT NULL DEFAULT now()
);

ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Listings viewable by authenticated users"
  ON public.listings FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own listings"
  ON public.listings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their own listings"
  ON public.listings FOR UPDATE TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their own listings"
  ON public.listings FOR DELETE TO authenticated
  USING (auth.uid() = seller_id);

CREATE INDEX idx_listings_seller_id  ON public.listings (seller_id);
CREATE INDEX idx_listings_category   ON public.listings (category);
CREATE INDEX idx_listings_created_at ON public.listings (created_at DESC);
CREATE INDEX idx_listings_status     ON public.listings (status);

CREATE OR REPLACE TRIGGER set_listings_updated_at
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- All done! Run: SELECT * FROM public.listings; to confirm the table exists.
-- =============================================================================
