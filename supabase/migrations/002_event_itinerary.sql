-- RaftUp Database Schema
-- Migration: 002_event_itinerary
-- Adds itinerary stops and digital waivers

-- ============================================
-- EVENT ITINERARY STOPS
-- ============================================

CREATE TABLE event_itinerary_stops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  
  -- Stop details
  stop_order INT NOT NULL,
  stop_type VARCHAR(30) CHECK (stop_type IN ('assembly', 'travel', 'activity', 'meal', 'accommodation', 'rest', 'photo', 'end')) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Location
  location GEOGRAPHY(POINT),
  address TEXT,
  place_name VARCHAR(255),
  
  -- Timing
  scheduled_time TIME,
  duration_minutes INT,
  
  -- Additional info
  icon VARCHAR(10),
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(event_id, stop_order)
);

CREATE INDEX idx_itinerary_event ON event_itinerary_stops(event_id);
CREATE INDEX idx_itinerary_order ON event_itinerary_stops(event_id, stop_order);

-- RLS
ALTER TABLE event_itinerary_stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Itinerary stops visible to all for published events" ON event_itinerary_stops
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM events 
      WHERE events.id = event_itinerary_stops.event_id 
      AND (events.status = 'published' OR events.organizer_id = auth.uid())
    )
  );

CREATE POLICY "Organizers can manage itinerary stops" ON event_itinerary_stops
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM events 
      WHERE events.id = event_itinerary_stops.event_id 
      AND events.organizer_id = auth.uid()
    )
  );

-- ============================================
-- DIGITAL WAIVERS
-- ============================================

CREATE TABLE waiver_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organizer_id UUID REFERENCES profiles(id),
  
  name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  version INT DEFAULT 1,
  is_default BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE signed_waivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  template_id UUID REFERENCES waiver_templates(id),
  
  -- Signature data
  signature_data TEXT, -- Base64 encoded signature image
  signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT,
  
  -- Legal snapshot
  waiver_content_snapshot TEXT, -- Store the waiver content at time of signing
  
  UNIQUE(booking_id, user_id)
);

CREATE INDEX idx_signed_waivers_booking ON signed_waivers(booking_id);
CREATE INDEX idx_signed_waivers_user ON signed_waivers(user_id);

-- RLS
ALTER TABLE waiver_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE signed_waivers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Waiver templates visible to all" ON waiver_templates
  FOR SELECT USING (true);

CREATE POLICY "Organizers can manage own templates" ON waiver_templates
  FOR ALL USING (organizer_id = auth.uid() OR organizer_id IS NULL);

CREATE POLICY "Users can view own signed waivers" ON signed_waivers
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can sign waivers" ON signed_waivers
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================
-- ADD price_per_person TO EVENTS (if missing)
-- ============================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'events' AND column_name = 'price_per_person'
  ) THEN
    ALTER TABLE events ADD COLUMN price_per_person DECIMAL(10,2);
    UPDATE events SET price_per_person = base_price WHERE price_per_person IS NULL;
  END IF;
END $$;
