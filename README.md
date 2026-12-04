# YouTube AI Manager

## What it does
- List your channel videos: GET /videos
- Get a video's views / likes / comments: GET /video/:id
- AI titles, descriptions, tags, hashtags: POST /generate { "topic": "GTA funny moments" }
- Update a video (needs OAuth, see step 4)

## Setup - do this on a PC, not only on phone
1. Get a YouTube API key: Google Cloud Console > create project > enable YouTube Data API v3 > create API key.
2. Get a Claude API key: console.anthropic.com > API Keys.
3. Create a file called `.env` next to index.js:
