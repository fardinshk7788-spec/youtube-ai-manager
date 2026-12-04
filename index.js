// YouTube AI Manager - index.js
require('dotenv').config();
const express = require('express');
const { google } = require('googleapis');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL_ID = process.env.CHANNEL_ID;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const youtube = google.youtube({ version: 'v3', auth: YOUTUBE_API_KEY });
const anthropic = ANTHROPIC_API_KEY ? new Anthropic({ apiKey: ANTHROPIC_API_KEY }) : null;

app.get('/', (req, res) => {
  res.json({ status: 'YouTube AI Manager is running', features: ['list-videos', 'video-details', 'ai-generate', 'update-video'] });
});

app.get('/videos', async (req, res) => {
  try {
    const maxResults = Number(req.query.limit || 10);
    const r = await youtube.search.list({
      part: 'snippet', channelId: CHANNEL_ID, maxResults, order: 'date', type: 'video',
    });
    const videos = r.data.items.map(v => ({
      videoId: v.id.videoId,
      title: v.snippet.title,
      description: v.snippet.description,
      publishedAt: v.snippet.publishedAt,
      thumbnail: v.snippet.thumbnails?.high?.url,
      url: `https://www.youtube.com/watch?v=${v.id.videoId}`,
    }));
    res.json({ count: videos.length, videos });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/video/:id', async (req, res) => {
  try {
    const r = await youtube.videos.list({ part: 'snippet,statistics', id: req.params.id });
    if (!r.data.items.length) return res.status(404).json({ error: 'Video not found' });
    const v = r.data.items[0];
    res.json({
      videoId: v.id, title: v.snippet.title, description: v.snippet.description,
      tags: v.snippet.tags || [], views: v.statistics.viewCount,
      likes: v.statistics.likeCount, comments: v.statistics.commentCount,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/generate', async (req, res) => {
  const { topic, style } = req.body;
  if (!topic) return res.status(400).json({ error: 'Send { "topic": "your video idea" }' });
  if (!anthropic) {
    return res.json({
      title: `${topic} - You Won't Believe What Happens Next!`,
      description: `${topic}\n\nWatch till the end and subscribe for more videos like this!`,
      tags: [topic, 'viral', 'trending', 'youtube shorts'],
      hashtags: '#viral #trending #youtube',
      note: 'Add ANTHROPIC_API_KEY in .env to get real Claude AI titles instead of this template.',
    });
  }
  try {
    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-5', max_tokens: 800,
      messages: [{ role: 'user', content: `Write for a YouTube video about: "${topic}". Style: ${style || 'fun, viral, short'}. Return JSON only with keys: title, description, tags (array), hashtags (string).` }],
    });
    const text = msg.content.map(b => b.text || '').join('');
    res.json(JSON.parse(text));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/video/:id', async (req, res) => {
  res.status(501).json({
    error: 'Updating / uploading needs YouTube OAuth, not just an API key. See README step 4 - add your OAuth client, then this endpoint can use it.',
    received: req.body,
  });
});

app.listen(PORT, () => console.log(`YouTube AI Manager running on http://localhost:${PORT}`));
