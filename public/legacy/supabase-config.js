// Supabase Configuration
// Replace these with your actual Supabase project credentials

if (!window.SUPABASE_URL) window.SUPABASE_URL = 'https://isdpneifouaejywcrpee.supabase.co';
if (!window.SUPABASE_ANON_KEY) window.SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzZHBuZWlmb3VhZWp5d2NycGVlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2Nzc1MDQsImV4cCI6MjA5OTI1MzUwNH0.26X9t34GuJUrZl6FctG-pKOOVYl7osp65iS-cBhfupU';

// Initialize Supabase client
// This will be loaded from CDN in index.html

function initializeSupabase() {
    if (typeof window.supabase === 'undefined') {
        console.error('Supabase library not loaded. Make sure to include the Supabase CDN script.');
        return null;
    }

    // Check if client is already initialized in window
    if (!window.supabaseClient) {
        window.supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
        console.log('Supabase client initialized');
    }
    return window.supabaseClient;
}

// Export for use in other files
window.getSupabaseClient = function () {
    return initializeSupabase();
};
