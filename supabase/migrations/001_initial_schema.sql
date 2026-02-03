-- RaftUp Database Schema
-- Migration: 001_initial_schema

-- ============================================
-- EXTENSIONS
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================
-- PROFILES (extends auth.users)
-- ============================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name VARCHAR(100),
  avatar_url TEXT,
  bio TEXT,
  location_city VARCHAR(100),
  location_state VARCHAR(50),
  experience_level VARCHAR(20) CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'expert')) DEFAULT 'beginner',
  
  -- Stats
  total_events INT DEFAULT 0,
  total_river_km DECIMAL(10,2) DEFAULT 0,
  
  -- Role
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('guest', 'member', 'admin')),
  
  -- Organizer-specific (Razorpay Route)
  organization_name VARCHAR(255),
  is_verified_organizer BOOLEAN DEFAULT FALSE,
  razorpay_account_id VARCHAR(255),
  pan_number VARCHAR(10),
  gst_number VARCHAR(15),
  
  -- Safety
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(15),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- EVENTS
-- ============================================

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organizer_id UUID REFERENCES profiles(id) NOT NULL,
  
  -- Basic Info
  title VARCHAR(255) NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  gallery_urls TEXT[],
  
  -- Location
  river_name VARCHAR(255) NOT NULL,
  river_section VARCHAR(255),
  state VARCHAR(50),
  put_in_location GEOGRAPHY(POINT),
  take_out_location GEOGRAPHY(POINT),
  meeting_point GEOGRAPHY(POINT),
  meeting_address TEXT,
  
  -- Schedule
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  estimated_duration_hours DECIMAL(4,1),
  
  -- Difficulty
  difficulty_level VARCHAR(10) CHECK (difficulty_level IN ('I', 'II', 'III', 'IV', 'V', 'V+')) DEFAULT 'II',
  min_age INT DEFAULT 12,
  swimming_required BOOLEAN DEFAULT TRUE,
  experience_required VARCHAR(20),
  
  -- Capacity
  min_participants INT DEFAULT 4,
  max_participants INT NOT NULL,
  current_participants INT DEFAULT 0,
  
  -- Pricing (INR)
  base_price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  early_bird_price DECIMAL(10,2),
  early_bird_deadline TIMESTAMPTZ,
  
  -- What's included
  equipment_provided TEXT[],
  meals_included TEXT[],
  what_to_bring TEXT[],
  
  -- Status
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- ============================================
-- BOOKINGS
-- ============================================

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  
  -- Payment link
  pool_contribution_id UUID,
  
  -- Waiver
  waiver_signed_at TIMESTAMPTZ,
  waiver_signature TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(event_id, user_id)
);

-- ============================================
-- PAYMENT POOLS (Razorpay)
-- ============================================

CREATE TABLE payment_pools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  creator_id UUID REFERENCES profiles(id) NOT NULL,
  
  name VARCHAR(255),
  total_target DECIMAL(10,2) NOT NULL,
  collected_amount DECIMAL(10,2) DEFAULT 0,
  
  -- Split type
  split_type VARCHAR(20) DEFAULT 'equal' CHECK (split_type IN ('equal', 'custom', 'itemized')),
  
  -- Escrow status
  status VARCHAR(20) DEFAULT 'collecting' CHECK (status IN ('collecting', 'funded', 'released', 'refunded', 'partial_refund')),
  escrow_release_date TIMESTAMPTZ,
  
  -- Razorpay tracking
  transfer_id VARCHAR(255),
  released_at TIMESTAMPTZ,
  
  -- Deadlines
  contribution_deadline TIMESTAMPTZ,
  auto_refund_if_not_met BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pool_contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pool_id UUID REFERENCES payment_pools(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  
  amount_assigned DECIMAL(10,2) NOT NULL,
  amount_paid DECIMAL(10,2) DEFAULT 0,
  
  -- For itemized splits
  items JSONB,
  
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'refunded')),
  
  -- Razorpay tracking
  razorpay_order_id VARCHAR(255),
  razorpay_payment_id VARCHAR(255),
  refund_id VARCHAR(255),
  
  paid_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  
  UNIQUE(pool_id, user_id)
);

-- Update booking with contribution reference
ALTER TABLE bookings 
ADD CONSTRAINT fk_pool_contribution 
FOREIGN KEY (pool_contribution_id) REFERENCES pool_contributions(id);

-- ============================================
-- SAFETY
-- ============================================

CREATE TABLE active_trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  organizer_id UUID REFERENCES profiles(id) NOT NULL,
  
  started_at TIMESTAMPTZ NOT NULL,
  expected_end TIMESTAMPTZ NOT NULL,
  buffer_minutes INT DEFAULT 120,
  
  closed_at TIMESTAMPTZ,
  
  -- Alert tracking
  alert_level INT DEFAULT 0,
  last_alert_at TIMESTAMPTZ,
  
  UNIQUE(event_id)
);

CREATE TABLE river_hazards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES profiles(id) NOT NULL,
  
  location GEOGRAPHY(POINT) NOT NULL,
  river_name VARCHAR(255) NOT NULL,
  state VARCHAR(50),
  
  hazard_type VARCHAR(50) CHECK (hazard_type IN ('strainer', 'rapid', 'dam', 'rock', 'debris', 'other')),
  severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high')),
  description TEXT,
  photo_urls TEXT[],
  
  -- Crowdsource validation
  confirmations INT DEFAULT 1,
  disputes INT DEFAULT 0,
  
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'disputed')),
  
  reported_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  
  -- Offline sync
  local_id VARCHAR(50),
  synced_at TIMESTAMPTZ
);

-- ============================================
-- COMMUNITY
-- ============================================

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  
  content TEXT,
  media_urls TEXT[],
  river_name VARCHAR(255),
  location GEOGRAPHY(POINT),
  
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE post_likes (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE post_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE follows (
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id)
);

-- ============================================
-- BADGES & GAMIFICATION
-- ============================================

CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  badge_type VARCHAR(50) NOT NULL,
  badge_name VARCHAR(100) NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_type)
);

-- ============================================
-- RIVER DATA
-- ============================================

CREATE TABLE rivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  state VARCHAR(50) NOT NULL,
  country VARCHAR(50) DEFAULT 'India'
);

CREATE TABLE river_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  river_id UUID REFERENCES rivers(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(255) NOT NULL,
  difficulty_level VARCHAR(10) CHECK (difficulty_level IN ('I', 'II', 'III', 'IV', 'V', 'V+')),
  distance_km DECIMAL(10,2),
  put_in_location GEOGRAPHY(POINT),
  take_out_location GEOGRAPHY(POINT)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_events_river ON events(river_name);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_event ON bookings(event_id);
CREATE INDEX idx_hazards_river ON river_hazards(river_name);
CREATE INDEX idx_hazards_status ON river_hazards(status);
CREATE INDEX idx_posts_author ON posts(author_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE pool_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE river_hazards ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE active_trips ENABLE ROW LEVEL SECURITY;

-- Profiles: Public read, self update
CREATE POLICY "Profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Events: Published visible to all, organizers manage own
CREATE POLICY "Published events visible to all" ON events
  FOR SELECT USING (status = 'published' OR organizer_id = auth.uid());

CREATE POLICY "Organizers can create events" ON events
  FOR INSERT WITH CHECK (organizer_id = auth.uid());

CREATE POLICY "Organizers can update own events" ON events
  FOR UPDATE USING (organizer_id = auth.uid());

CREATE POLICY "Organizers can delete own events" ON events
  FOR DELETE USING (organizer_id = auth.uid());

-- Bookings: Users see own, organizers see their events' bookings
CREATE POLICY "Users can view own bookings" ON bookings
  FOR SELECT USING (
    user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM events 
      WHERE events.id = bookings.event_id 
      AND events.organizer_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own bookings" ON bookings
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own bookings" ON bookings
  FOR UPDATE USING (user_id = auth.uid());

-- Pools: Visible to participants and organizer
CREATE POLICY "Pool visible to participants" ON payment_pools
  FOR SELECT USING (
    creator_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM pool_contributions 
      WHERE pool_contributions.pool_id = payment_pools.id 
      AND pool_contributions.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM events 
      WHERE events.id = payment_pools.event_id 
      AND events.organizer_id = auth.uid()
    )
  );

CREATE POLICY "Users can create pools" ON payment_pools
  FOR INSERT WITH CHECK (creator_id = auth.uid());

-- Contributions: Users see own
CREATE POLICY "Users can view own contributions" ON pool_contributions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create own contributions" ON pool_contributions
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Hazards: All can view, authenticated can create
CREATE POLICY "Hazards visible to all" ON river_hazards
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can report hazards" ON river_hazards
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Reporters can update own hazards" ON river_hazards
  FOR UPDATE USING (reporter_id = auth.uid());

-- Posts: All can view, authenticated can create
CREATE POLICY "Posts visible to all" ON posts
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create posts" ON posts
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

CREATE POLICY "Authors can update own posts" ON posts
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY "Authors can delete own posts" ON posts
  FOR DELETE USING (author_id = auth.uid());

-- Active trips: Organizers manage
CREATE POLICY "Active trips visible to participants" ON active_trips
  FOR SELECT USING (
    organizer_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.event_id = active_trips.event_id 
      AND bookings.user_id = auth.uid()
    )
  );

CREATE POLICY "Organizers can manage trips" ON active_trips
  FOR ALL USING (organizer_id = auth.uid());

-- ============================================
-- FUNCTIONS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Update event participant count
CREATE OR REPLACE FUNCTION update_event_participants()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE events SET current_participants = current_participants + 1
    WHERE id = NEW.event_id AND NEW.status = 'confirmed';
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status != 'confirmed' AND NEW.status = 'confirmed' THEN
      UPDATE events SET current_participants = current_participants + 1
      WHERE id = NEW.event_id;
    ELSIF OLD.status = 'confirmed' AND NEW.status != 'confirmed' THEN
      UPDATE events SET current_participants = current_participants - 1
      WHERE id = NEW.event_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.status = 'confirmed' THEN
      UPDATE events SET current_participants = current_participants - 1
      WHERE id = OLD.event_id;
    END IF;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_event_participants_trigger
  AFTER INSERT OR UPDATE OR DELETE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_event_participants();

-- Update post counts
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET likes_count = likes_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_post_likes_count_trigger
  AFTER INSERT OR DELETE ON post_likes
  FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();
