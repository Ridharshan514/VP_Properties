import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

const env = readFileSync('.env', 'utf8');
const url = env.match(/^VITE_SUPABASE_URL="([^"]+)"/m)?.[1];
const key = env.match(/^VITE_SUPABASE_PUBLISHABLE_KEY="([^"]+)"/m)?.[1];

async function readPosts(filter: string) {
  if (!url || !key) throw new Error('Missing public API configuration — copy .env.example to .env and fill in your backend values');
  return fetch(`${url}/rest/v1/blog_posts?select=id,status&${filter}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
}

test('signed-out visitors can read published blog posts', async () => {
  const response = await readPosts('status=eq.published');
  expect(response.status).toBe(200);
  const posts = await response.json();
  expect(Array.isArray(posts)).toBe(true);
  for (const post of posts) expect(post.status).toBe('published');
});

test('signed-out visitors cannot read unpublished blog posts', async () => {
  const response = await readPosts('status=neq.published');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([]);
});