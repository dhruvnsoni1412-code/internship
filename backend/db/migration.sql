-- Create custom enum types
DO $$ BEGIN
    CREATE TYPE app_role AS ENUM ('admin', 'user');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create Jewellery Items Table
CREATE TABLE IF NOT EXISTS public.jewellery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    metal TEXT, -- 'Gold', 'Silver', 'Platinum', 'Rose Gold'
    stone TEXT, -- 'Diamond', 'Sapphire', 'Emerald', 'Ruby', 'None'
    reason TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create Profiles Table (extends Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(user_id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create User Roles Table
CREATE TABLE IF NOT EXISTS public.user_roles (
    user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    role app_role DEFAULT 'user',
    PRIMARY KEY (user_id, role)
);

-- Create Favourites Table
CREATE TABLE IF NOT EXISTS public.favourites (
    user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    jewellery_id UUID REFERENCES public.jewellery_items(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (user_id, jewellery_id)
);

-- RLS (Row Level Security) - Basic setup
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jewellery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favourites ENABLE ROW LEVEL SECURITY;

-- Policies (Simplified for development, should be refined)
CREATE POLICY "Public read for categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public read for items" ON public.jewellery_items FOR SELECT USING (true);
CREATE POLICY "Users can see their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their favourites" ON public.favourites FOR ALL USING (auth.uid() = user_id);
