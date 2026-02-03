import fetch from 'node-fetch';

describe('Connectivity Sanity Checks', () => {
    const METRO_URL = 'http://localhost:8081';
    const MOCK_API_URL = 'http://localhost:3001';
    const SUPABASE_URL = 'http://127.0.0.1:54321';

    test('Metro Bundler is reachable', async () => {
        const response = await fetch(METRO_URL);
        expect(response.status).toBe(200);
    });

    test('Mock API is reachable', async () => {
        const response = await fetch(MOCK_API_URL);
        expect(response.status).toBe(200);
    });

    test('Supabase REST API is reachable', async () => {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
            headers: {
                'apikey': process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
            }
        });
        expect(response.status).toBe(200);
    });
});
