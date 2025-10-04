Inner Passion - Render-ready package
-----------------------------------

Contents:
- server.js      -> Express server serving static files from /dist and API routes under /api/*
- dist/          -> Static frontend (drop-in)
- package.json   -> start script and dependencies

Environment variables (set these in Render dashboard -> Environment):
- EMAIL_USER (innerpassion1@gmail.com)
- EMAIL_PASS (Gmail app password - 16 char)
- EMAIL_RECEIVER (innerpassion1@gmail.com)
- OPENAI_KEY (sk-...)
- JWT_SECRET (random string)

Render deployment steps (quick):
1. Push this repo to GitHub.
2. Sign in to https://render.com and click 'New' -> 'Web Service' -> 'Connect a repo'.
3. Select repo and branch (main). Render should auto-detect Node.
4. Build command: (leave blank)
   Start command: npm start
5. Add Environment variables in Service -> Environment.
6. Create the service -> wait for deployment to finish.
7. Visit the Render URL provided (e.g. https://innerpassion.onrender.com).

Quick tests:
- GET /api/products
- POST /api/orders (JSON)
- POST /api/ai-perfume (JSON with prompt)

If you want I can also generate a GitHub repo zip with README and instructions for CI/CD. 
