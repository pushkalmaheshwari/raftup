/**
 * Integration tests for Supabase data fetching
 * These tests run against the local Supabase instance
 */

describe('Supabase Data Fetching', () => {
    const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
    const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

    describe('Events', () => {
        it('should fetch published events', async () => {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/events?status=eq.published&select=id,title,status`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json',
                }
            });

            expect(response.status).toBe(200);

            const events = await response.json();
            expect(Array.isArray(events)).toBe(true);
            expect(events.length).toBeGreaterThan(0);

            // Verify seeded events are present
            const titles = events.map((e: any) => e.title);
            expect(titles).toContain('Weekend Rafting at Rishikesh');
        });

        it('should fetch event by ID', async () => {
            const eventId = 'e1e1e1e1-e1e1-e1e1-e1e1-e1e1e1e1e1e1';
            const response = await fetch(`${SUPABASE_URL}/rest/v1/events?id=eq.${eventId}&select=*`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json',
                }
            });

            expect(response.status).toBe(200);

            const events = await response.json();
            expect(events.length).toBe(1);
            expect(events[0].title).toBe('Weekend Rafting at Rishikesh');
            expect(events[0].river_name).toBe('Ganga');
        });
    });

    describe('Profiles', () => {
        it('should fetch profiles list', async () => {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=id,display_name&limit=5`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json',
                }
            });

            expect(response.status).toBe(200);

            const profiles = await response.json();
            expect(Array.isArray(profiles)).toBe(true);

            // Verify seeded organizer is present
            const names = profiles.map((p: any) => p.display_name);
            expect(names).toContain('Ganga Guides');
        });
    });

    describe('Rivers', () => {
        it('should fetch rivers list', async () => {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/rivers?select=id,name,state`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Content-Type': 'application/json',
                }
            });

            expect(response.status).toBe(200);

            const rivers = await response.json();
            expect(Array.isArray(rivers)).toBe(true);
            expect(rivers.length).toBeGreaterThanOrEqual(5);

            // Verify seeded rivers are present
            const riverNames = rivers.map((r: any) => r.name);
            expect(riverNames).toContain('Ganga');
            expect(riverNames).toContain('Teesta');
        });
    });
});
