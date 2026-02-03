/**
 * Browser Auto-Tests
 * These tests run automatically after page load to verify functionality
 * Results are displayed in the browser console
 */

import supabase from '../lib/supabase';

// Environment variables for tests
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJFUzI1NiIsImtpZCI6ImI4MTI2OWYxLTIxZDgtNGYyZS1iNzE5LWMyMjQwYTg0MGQ5MCIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjIwODQwNzcwMDl9.cyDizPCacsPVDi9lU-55_ZKW6wScT_v21eRUZURwxK7aygN09hc2FbvlTT_p7kxVFga7FUpVPjy7Oz4E7C9Z3Q';

interface TestResult {
    name: string;
    passed: boolean;
    message: string;
    duration: number;
}

const tests: { name: string; fn: () => Promise<boolean> }[] = [
    {
        name: 'Supabase Connection',
        fn: async () => {
            const response = await fetch(`${supabaseUrl}/rest/v1/`, {
                headers: {
                    'apikey': supabaseAnonKey,
                },
            });
            return response.status === 200;
        },
    },
    {
        name: 'Events API',
        fn: async () => {
            const { error } = await supabase
                .from('events')
                .select('id')
                .limit(1);
            return !error;
        },
    },
    {
        name: 'Profiles API',
        fn: async () => {
            const { error } = await supabase
                .from('profiles')
                .select('id')
                .limit(1);
            return !error;
        },
    },
    {
        name: 'DOM Rendering',
        fn: async () => {
            const root = document.getElementById('root');
            return root !== null && root.children.length > 0;
        },
    },
    {
        name: 'Navigation Links',
        fn: async () => {
            const links = document.querySelectorAll('nav a');
            return links.length >= 2;
        },
    },
];

export async function runAutoTests(): Promise<TestResult[]> {
    // Only run in development mode
    if (import.meta.env.PROD) {
        return [];
    }

    console.group('🧪 RaftUp Browser Auto-Tests');
    console.log('Running automated tests...\n');

    const results: TestResult[] = [];

    for (const test of tests) {
        const startTime = performance.now();
        let passed = false;
        let message = '';

        try {
            passed = await test.fn();
            message = passed ? 'Passed' : 'Failed';
        } catch (error) {
            passed = false;
            message = error instanceof Error ? error.message : 'Unknown error';
        }

        const duration = performance.now() - startTime;

        results.push({
            name: test.name,
            passed,
            message,
            duration,
        });

        const icon = passed ? '✅' : '❌';
        const color = passed ? 'color: #10b981' : 'color: #ef4444';
        console.log(`%c${icon} ${test.name}: ${message} (${duration.toFixed(0)}ms)`, color);
    }

    const passedCount = results.filter((r) => r.passed).length;
    const totalCount = results.length;
    const allPassed = passedCount === totalCount;

    console.log('\n');
    console.log(
        `%c${allPassed ? '🎉' : '⚠️'} ${passedCount}/${totalCount} tests passed`,
        allPassed ? 'color: #10b981; font-weight: bold' : 'color: #f59e0b; font-weight: bold'
    );
    console.groupEnd();

    // Also render results to the page if we're in development
    renderTestResults(results);

    return results;
}

function renderTestResults(results: TestResult[]) {
    // Remove existing panel if present
    const existing = document.getElementById('auto-test-results');
    if (existing) {
        existing.remove();
    }

    const passedCount = results.filter((r) => r.passed).length;
    const allPassed = passedCount === results.length;

    const panel = document.createElement('div');
    panel.id = 'auto-test-results';
    panel.className = 'test-results';
    panel.innerHTML = `
    <h4>🧪 Auto-Tests (${passedCount}/${results.length})</h4>
    ${results
            .map(
                (r) => `
      <div class="test-item ${r.passed ? 'test-pass' : 'test-fail'}">
        ${r.passed ? '✓' : '✗'} ${r.name}
      </div>
    `
            )
            .join('')}
    <div style="margin-top: 8px; font-size: 11px; opacity: 0.7;">
      ${allPassed ? '✨ All tests passed!' : '⚠️ Some tests failed'}
    </div>
  `;

    // Add close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.style.cssText = `
    position: absolute;
    top: 8px;
    right: 8px;
    background: none;
    border: none;
    color: white;
    font-size: 16px;
    cursor: pointer;
    opacity: 0.7;
  `;
    closeBtn.onclick = () => panel.remove();
    panel.style.position = 'relative';
    panel.appendChild(closeBtn);

    document.body.appendChild(panel);
}

export default runAutoTests;
