// server.js - Express server serving static front + APIs for Render
const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');
const fetch = require('node-fetch');

const app = express();
app.use(express.json());

const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

const EMAIL_USER = process.env.EMAIL_USER || '';
const EMAIL_PASS = process.env.EMAIL_PASS || '';
const EMAIL_RECEIVER = process.env.EMAIL_RECEIVER || EMAIL_USER;
const OPENAI_KEY = process.env.OPENAI_KEY || '';
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

function genOrderId(){
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2,8);
  return `ORD-${ts}-${rnd}`.toUpperCase();
}

app.get('/api/products', (req, res) => {
  const products = [
    { id: "p1", name: "Amber Noir", description: "Bold amber & oud.", price: 150, photoUrl: "/logo.png", quantity: 5 },
    { id: "p2", name: "Vintage Rose", description: "Timeless rose & sandalwood.", price: 120, photoUrl: "/logo.png", quantity: 3 }
  ];
  res.json(products);
});

app.post('/api/orders', async (req, res) => {
  try {
    const data = req.body || {};
    if (!Array.isArray(data.items) || !data.address) {
      return res.status(400).json({ error: 'Invalid payload: items and address required' });
    }
    const orderId = genOrderId();
    const createdAt = new Date().toISOString();
    const order = { id: orderId, items: data.items, total: data.total || 0, address: data.address, userEmail: data.userEmail||null, incognito: !!data.incognito, createdAt };

    if (EMAIL_USER && EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: EMAIL_USER, pass: EMAIL_PASS }
      });
      const itemsHtml = order.items.map(it=>`<li>${it.name} x ${it.qty} — ${it.price}</li>`).join('');
      const mailHtml = `<h2>New Order: ${orderId}</h2><p><strong>Total:</strong> ${order.total}</p><p><strong>Address:</strong> ${order.address.line1||''}, ${order.address.city||''}, ${order.address.country||''}</p><ul>${itemsHtml}</ul><p>Created: ${createdAt}</p>`;
      await transporter.sendMail({ from: EMAIL_USER, to: EMAIL_RECEIVER, subject: `Order ${orderId} — Inner Passion`, html: mailHtml });
      return res.json({ success: true, orderId, emailed: true, order });
    } else {
      return res.json({ success: true, orderId, emailed: false, order, warning: 'EMAIL not configured' });
    }
  } catch (err) {
    console.error('Order error', err);
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai-perfume', async (req, res) => {
  try {
    const body = req.body || {};
    const prompt = body.prompt || 'Create a luxury perfume concept for a romantic evening in Phuket.';
    if (!OPENAI_KEY) return res.status(500).json({ error: 'OPENAI key not configured' });

    const payload = { model: 'gpt-4o-mini', messages: [{role:'user', content: prompt}], max_tokens: 450, temperature: 0.8 };
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_KEY}` },
      body: JSON.stringify(payload)
    });
    if (!r.ok) {
      const text = await r.text();
      return res.status(502).json({ error: 'OpenAI error', details: text });
    }
    const j = await r.json();
    const reply = j.choices?.[0]?.message?.content || JSON.stringify(j);
    return res.json({ success: true, result: reply, raw: j });
  } catch (err) {
    console.error('AI error', err);
    return res.status(500).json({ error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on port ${port}`));
