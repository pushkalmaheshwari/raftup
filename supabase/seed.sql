-- RaftUp Seed Data for Local Development

-- ============================================
-- RIVERS
-- ============================================

INSERT INTO rivers (id, name, state) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Ganga', 'Uttarakhand'),
  ('22222222-2222-2222-2222-222222222222', 'Beas', 'Himachal Pradesh'),
  ('33333333-3333-3333-3333-333333333333', 'Teesta', 'Sikkim'),
  ('44444444-4444-4444-4444-444444444444', 'Kundalika', 'Maharashtra'),
  ('55555555-5555-5555-5555-555555555555', 'Barapole', 'Karnataka');

INSERT INTO river_sections (river_id, name, difficulty_level, distance_km) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Shivpuri-Rishikesh', 'III', 16),
  ('11111111-1111-1111-1111-111111111111', 'Marine Drive-Rishikesh', 'III', 26),
  ('11111111-1111-1111-1111-111111111111', 'Kaudiyala-Rishikesh', 'IV', 35),
  ('11111111-1111-1111-1111-111111111111', 'Brahmpuri-Rishikesh', 'II', 9),
  ('22222222-2222-2222-2222-222222222222', 'Pirdi-Jhiri', 'II', 14),
  ('22222222-2222-2222-2222-222222222222', 'Bhuntar-Bajaura', 'III', 18),
  ('33333333-3333-3333-3333-333333333333', 'Melli-Teesta Bazaar', 'IV', 28),
  ('44444444-4444-4444-4444-444444444444', 'Kolad Section', 'II', 12),
  ('55555555-5555-5555-5555-555555555555', 'Coorg Section', 'III', 8);

-- ============================================
-- TEST USERS (create these via Supabase Auth first)
-- These will be created automatically when users sign up
-- For testing, manually insert profile data
-- ============================================

-- Note: In local dev, create users via Supabase Studio or auth.signUp()
-- Then these profiles will be auto-created via the trigger

-- To manually create test data after auth users exist:
-- UPDATE profiles SET 
--   display_name = 'Admin User',
--   role = 'admin',
--   is_verified_organizer = true,
--   organization_name = 'River Rapids Adventures'
-- WHERE id = '<auth-user-id>';

-- ============================================
-- SAMPLE EVENTS (will need valid organizer_id)
-- ============================================

-- These can be inserted after creating a test organizer user
-- Example insert (replace organizer_id with actual UUID):

/*
INSERT INTO events (
  organizer_id,
  title,
  description,
  river_name,
  river_section,
  state,
  start_date,
  end_date,
  estimated_duration_hours,
  difficulty_level,
  min_age,
  min_participants,
  max_participants,
  base_price,
  status
) VALUES
(
  '<organizer-uuid>',
  'Weekend Rafting at Rishikesh',
  'Join us for an exciting weekend of rafting on the holy Ganga! This trip covers the popular Shivpuri-Rishikesh stretch with Class III rapids.',
  'Ganga',
  'Shivpuri-Rishikesh',
  'Uttarakhand',
  NOW() + INTERVAL '7 days',
  NOW() + INTERVAL '7 days' + INTERVAL '6 hours',
  6,
  'III',
  12,
  4,
  12,
  2500,
  'published'
),
(
  '<organizer-uuid>',
  'Beginner Friendly: Kolad Rafting',
  'Perfect for first-timers! Easy Class II rapids on the beautiful Kundalika river near Mumbai.',
  'Kundalika',
  'Kolad Section',
  'Maharashtra',
  NOW() + INTERVAL '14 days',
  NOW() + INTERVAL '14 days' + INTERVAL '4 hours',
  4,
  'II',
  10,
  6,
  20,
  1800,
  'published'
),
(
  '<organizer-uuid>',
  'Advanced: Teesta Expedition',
  'For experienced rafters only! Take on the challenging Class IV rapids of the mighty Teesta in Sikkim.',
  'Teesta',
  'Melli-Teesta Bazaar',
  'Sikkim',
  NOW() + INTERVAL '21 days',
  NOW() + INTERVAL '21 days' + INTERVAL '8 hours',
  8,
  'IV',
  18,
  4,
  8,
  4500,
  'published'
);
*/

-- ============================================
-- SAMPLE HAZARDS
-- ============================================

-- Insert some sample hazards for testing
-- These don't need auth user references for viewing

/*
INSERT INTO river_hazards (
  reporter_id,
  location,
  river_name,
  state,
  hazard_type,
  severity,
  description,
  status
) VALUES
(
  '<reporter-uuid>',
  ST_MakePoint(78.3246, 30.0869)::geography,
  'Ganga',
  'Uttarakhand',
  'strainer',
  'medium',
  'Fallen tree partially blocking the channel near KM 12. Visible at low water levels.',
  'active'
),
(
  '<reporter-uuid>',
  ST_MakePoint(78.3456, 30.0912)::geography,
  'Ganga',
  'Uttarakhand',
  'rock',
  'low',
  'New boulder mid-channel after recent landslide. Easy to navigate around.',
  'active'
);
*/

-- ============================================
-- HELPFUL QUERIES FOR DEVELOPMENT
-- ============================================

-- View all events with organizer info:
-- SELECT e.*, p.display_name as organizer_name 
-- FROM events e 
-- JOIN profiles p ON e.organizer_id = p.id;

-- View all pools with contribution status:
-- SELECT pp.*, 
--   COUNT(pc.id) as total_contributors,
--   SUM(CASE WHEN pc.status = 'paid' THEN 1 ELSE 0 END) as paid_count
-- FROM payment_pools pp
-- LEFT JOIN pool_contributions pc ON pp.id = pc.pool_id
-- GROUP BY pp.id;

-- View active hazards by river:
-- SELECT river_name, COUNT(*) as hazard_count
-- FROM river_hazards
-- WHERE status = 'active'
-- GROUP BY river_name;

-- ============================================
-- ACTIVE TEST DATA (for local development)
-- ============================================

DO $$
DECLARE
    test_user_id UUID := '00000000-0000-0000-0000-000000000000';
BEGIN
    -- 1. Create a dummy user in auth.users if it doesn't exist
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at, role, aud, confirmation_token)
    VALUES (
        test_user_id,
        'organizer@raftup.app',
        '{"name": "Ganga Guides"}'::jsonb,
        NOW(),
        NOW(),
        'authenticated',
        'authenticated',
        'confirm_token'
    ) ON CONFLICT (id) DO NOTHING;

    -- 2. Ensure profile exists
    INSERT INTO public.profiles (id, display_name, role, is_verified_organizer, organization_name, bio)
    VALUES (
        test_user_id,
        'Ganga Guides',
        'admin',
        true,
        'Ganga Guides Adventures',
        'The premier rafting company in Rishikesh with over 20 years of experience.'
    ) ON CONFLICT (id) DO UPDATE SET
        is_verified_organizer = true,
        organization_name = 'Ganga Guides Adventures';

    -- 3. Seed Events
    INSERT INTO public.events (
        id, organizer_id, title, description, river_name, river_section, state,
        start_date, end_date, estimated_duration_hours, difficulty_level,
        min_participants, max_participants, base_price, status, published_at
    ) VALUES
    (
        'e1e1e1e1-e1e1-e1e1-e1e1-e1e1e1e1e1e1', test_user_id,
        'Weekend Rafting at Rishikesh',
        'Join us for an exciting weekend of rafting on the holy Ganga! This trip covers the popular Shivpuri-Rishikesh stretch with Class III rapids.',
        'Ganga', 'Shivpuri-Rishikesh', 'Uttarakhand',
        NOW() + INTERVAL '7 days', NOW() + INTERVAL '7 days' + INTERVAL '6 hours',
        6, 'III', 4, 12, 2500, 'published', NOW()
    ),
    (
        'e2e2e2e2-e2e2-e2e2-e2e2-e2e2e2e2e2e2', test_user_id,
        'Beginner Friendly: Kolad Rafting',
        'Perfect for first-timers! Easy Class II rapids on the beautiful Kundalika river near Mumbai.',
        'Kundalika', 'Kolad Section', 'Maharashtra',
        NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days' + INTERVAL '4 hours',
        4, 'II', 6, 20, 1800, 'published', NOW()
    ),
    (
        'e3e3e3e3-e3e3-e3e3-e3e3-e3e3e3e3e3e3', test_user_id,
        'Advanced: Teesta Expedition',
        'For experienced rafters only! Take on the challenging Class IV rapids of the mighty Teesta in Sikkim.',
        'Teesta', 'Melli-Teesta Bazaar', 'Sikkim',
        NOW() + INTERVAL '21 days', NOW() + INTERVAL '21 days' + INTERVAL '8 hours',
        8, 'IV', 4, 8, 4500, 'published', NOW()
    )
    ON CONFLICT (id) DO NOTHING;
END $$;
