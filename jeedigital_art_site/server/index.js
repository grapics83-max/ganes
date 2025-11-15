// server/index.js
require('dotenv').config();
const express = require('express');
const Razorpay = require('razorpay');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });

app.post('/api/create-order', async (req, res) => {
  try {
    const { amount } = req.body; // amount in paise
    if (!amount) return res.status(400).json({ error: 'amount required' });
    const options = { amount, currency: 'INR' };
    const order = await razorpay.orders.create(options);
    res.json({ id: order.id, amount: order.amount, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/place-order', (req, res) => {
  // In production, store order in DB and return order id. Simplified here.
  console.log('New COD order', req.body);
  res.json({ id: 'ORDER_' + Date.now() });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server running on', PORT));
