
-- Create enum for payment methods
CREATE TYPE public.payment_method AS ENUM ('online', 'cash');

-- Create enum for registration status
CREATE TYPE public.registration_status AS ENUM ('pending', 'approved', 'declined');

-- Create enum for app roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create timestamp update function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Registrations table
CREATE TABLE public.registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  batch TEXT NOT NULL,
  passing_year TEXT,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  payment_method payment_method NOT NULL DEFAULT 'online',
  transaction_id TEXT,
  sender_number TEXT,
  reference_id TEXT,
  cash_collector_name TEXT,
  cash_collector_batch TEXT,
  contact_number TEXT,
  amount NUMERIC NOT NULL DEFAULT 0,
  status registration_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Unique constraint on transaction_id (non-null only) to prevent duplicate TrxID
CREATE UNIQUE INDEX idx_unique_transaction_id ON public.registrations (transaction_id) WHERE transaction_id IS NOT NULL AND transaction_id != '';

-- Settings table (single-row config)
CREATE TABLE public.settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_price NUMERIC NOT NULL DEFAULT 0,
  cash_contact_name TEXT DEFAULT '',
  cash_contact_batch TEXT DEFAULT '',
  cash_contact_mobile TEXT DEFAULT '',
  bkash_number TEXT DEFAULT '',
  nagad_number TEXT DEFAULT '',
  event_name TEXT DEFAULT 'স্কুল ইফতার মাহফিল ২০২৬',
  event_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User roles table (security best practice - separate from profiles)
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Enable RLS on all tables
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS Policies for registrations
-- Anyone can insert (public registration)
CREATE POLICY "Anyone can register" ON public.registrations
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Only admins can view registrations
CREATE POLICY "Admins can view registrations" ON public.registrations
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can update registrations
CREATE POLICY "Admins can update registrations" ON public.registrations
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for settings
-- Anyone can read settings (needed for public page to show ticket price, contact info)
CREATE POLICY "Anyone can read settings" ON public.settings
  FOR SELECT TO anon, authenticated
  USING (true);

-- Only admins can update settings
CREATE POLICY "Admins can update settings" ON public.settings
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_roles
CREATE POLICY "Admins can view roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Triggers for updated_at
CREATE TRIGGER update_registrations_updated_at
  BEFORE UPDATE ON public.registrations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON public.settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default settings row
INSERT INTO public.settings (ticket_price, cash_contact_name, cash_contact_batch, cash_contact_mobile, bkash_number, nagad_number)
VALUES (500, 'দায়িত্বপ্রাপ্ত ব্যক্তি', '২০২০', '01XXXXXXXXX', '01XXXXXXXXX', '01XXXXXXXXX');
