-- Seed test data for waiver testing
INSERT INTO profiles (id, display_name, organization_name, is_verified_organizer) 
VALUES ('d7d03c23-57da-4121-a4b0-f7e27cfbf97d', 'Test Organizer', 'RaftUp Adventures', true)
ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name;

INSERT INTO events (id, title, description, river_name, difficulty_level, start_date, end_date, max_participants, current_participants, base_price, organizer_id, status)
VALUES (
  '758ef8a8-4447-4f25-83f1-d0096287959d',
  'Ganga River Rapids Adventure',
  'Experience the thrill of Class III rapids on the sacred Ganga river. Perfect for beginners and intermediate rafters.',
  'Ganga',
  'III',
  '2026-02-15T08:00:00Z',
  '2026-02-15T16:00:00Z',
  20,
  5,
  2500,
  'd7d03c23-57da-4121-a4b0-f7e27cfbf97d',
  'published'
) ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title;
