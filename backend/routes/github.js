// backend/routes/github.js
import express from 'express';
import axios from 'axios';

const router = express.Router();

// GET /api/github/files?owner=...&repo=...
router.get('/files', async (req, res) => {
  const { owner, repo } = req.query;

  if (!owner || !repo) {
    return res.status(400).json({ error: 'Missing owner or repo name' });
  }

  try {
    const response = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`,
      {
        headers: {
          Authorization: `token ${process.env.GITHUB_TOKEN}`,
          Accept: 'application/vnd.github+json',
        },
      }
    );

    const files = response.data.tree.filter((item) => item.type === 'blob');
    res.json(files);
  } catch (error) {
    console.error('GitHub API error:', error.message);
    res.status(500).json({ error: 'Failed to fetch files from GitHub' });
  }
});

export default router;
