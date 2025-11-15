// ArtStore.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';

const SITE_TITLE = 'jeedigital art srivilliputtur';
const CONTACT = '7010668136';

const CATEGORIES = [
  { id: 'all', name: 'அனைத்தும்' },
  { id: 'digital', name: 'டிஜிட்டல் ஆர்ட்' },
  { id: 'pencil', name: 'பென்சில் ஆர்ட்' },
  { id: 'poster', name: 'போஸ்டர் ஆர்ட்' },
  { id: 'single', name: 'சிங்கிள் கலர் ஆர்ட்' },
];

// Replace these product objects with your original art images and prices.
// Put your images in frontend/public/assets/... or change paths accordingly.
const PRODUCTS = [
  { id: 1, title: 'Digital Sunrise', category: 'digital', price: 1200, img: '/assets/digital1.jpg' },
  { id: 2, title: 'Pencil Portrait', category: 'pencil', price: 800, img: '/assets/pencil1.jpg' },
  { id: 3, title: 'Poster: City Vibes', category: 'poster', price: 600, img: '/assets/poster1.jpg' },
  { id: 4, title: 'Mono Bloom', category: 'single', price: 500, img: '/assets/single1.jpg' },
];

export default function ArtStore() {
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const [checkoutMethod, setCheckoutMethod] = useState('razorpay');
  const [loadingPayment, setLoadingPayment] = useState(false);

  useEffect(() => {
    PRODUCTS.forEach(p => { const i = new Image(); i.src = p.img; });
  }, []);

  const filtered = PRODUCTS.filter(p => category === 'all' ? true : p.category === category);

  function addToCart(product) {
    setCart(prev => [...prev, product]);
    alert(`${product.title} கார்டில் சேர்க்கப்பட்டது.`);
  }

  function removeFromCart(index) {
    setCart(prev => prev.filter((_, i) => i !== index));
  }

  async function loadRazorpayScript() {
    if (window.Razorpay) return;
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = res;
      s.onerror = rej;
      document.body.appendChild(s);
    });
  }

  async function payWithRazorpay() {
    try {
      setLoadingPayment(true);
      const amount = Math.round(cart.reduce((s, p) => s + p.price, 0) * 100);
      if (!amount) { alert('கார்ட் வெறுமை'); setLoadingPayment(false); return; }

      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!data || !data.id) throw new Error('Order creation failed');

      await loadRazorpayScript();

      const options = {
        key: data.key,
        amount: data.amount,
        currency: 'INR',
        name: SITE_TITLE,
        description: 'Art purchase',
        order_id: data.id,
        handler: function (response) {
          alert('Payment successful! Payment ID: ' + response.razorpay_payment_id);
          setCart([]);
        },
        prefill: { name: '', contact: CONTACT },
        notes: { contact: CONTACT },
        theme: { color: '#1e40af' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp) {
        alert('Payment failed: ' + (resp.error && resp.error.description));
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      alert('Payment பிழை: ' + err.message);
    } finally {
      setLoadingPayment(false);
    }
  }

  function payWithCOD() {
    const order = {
      items: cart,
      total: cart.reduce((s, p) => s + p.price, 0),
      method: 'COD',
      contact: CONTACT,
    };
    fetch('/api/place-order', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(order) })
      .then(r => r.json())
      .then(d => { alert('Order placed for COD. Order ID: ' + (d.id || '—')); setCart([]); })
      .catch(e => { console.error(e); alert('Order பிழை'); });
  }

  return (
    <div style={{padding:20, maxWidth:1100, margin:'0 auto'}}>
      <header style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20}}>
        <div>
          <h1 style={{margin:0}}>{SITE_TITLE}</h1>
          <div style={{fontSize:13, color:'#555'}}>Srivilliputtur • {CONTACT}</div>
        </div>
        <div style={{display:'flex', gap:10, alignItems:'center'}}>
          <a href="#" aria-label="Facebook"><Facebook size={18} /></a>
          <a href="#" aria-label="Instagram"><Instagram size={18} /></a>
          <a href="#" aria-label="Twitter"><Twitter size={18} /></a>
          <a href="#" aria-label="YouTube"><Youtube size={18} /></a>
          <div style={{padding:8, border:'1px solid #ddd', borderRadius:8}}>Cart ({cart.length})</div>
        </div>
      </header>

      <div style={{marginBottom:12, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>கலா சேலம் — படங்கள்</h2>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:16}}>
        {filtered.map(product => (
          <div key={product.id} style={{background:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 6px 18px rgba(0,0,0,0.06)'}}>
            <div style={{cursor:'pointer'}} onClick={() => setSelected(product)}>
              <img src={product.img} alt={product.title} style={{width:'100%', height:180, objectFit:'cover'}} />
            </div>
            <div style={{padding:12}}>
              <div style={{fontWeight:600}}>{product.title}</div>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8}}>
                <div style={{fontSize:13, color:'#666'}}>{CATEGORIES.find(c=>c.id===product.category)?.name}</div>
                <div style={{display:'flex', gap:8}}>
                  <button onClick={() => addToCart(product)} style={{padding:'6px 10px', borderRadius:8, background:'#0f172a', color:'#fff', border:'none'}}>சேர்</button>
                  <button onClick={() => setSelected(product)} style={{padding:'6px 10px', borderRadius:8}}>ப்ரிவியூ</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{marginTop:26, background:'#fff', padding:14, borderRadius:10}}>
        <h4>Cart ({cart.length})</h4>
        {cart.length===0 && <div style={{color:'#666'}}>Cart வா இருக்கிறது</div>}
        {cart.map((it, idx) => (
          <div key={idx} style={{display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #eee'}}>
            <div>
              <div style={{fontWeight:600}}>{it.title}</div>
              <div style={{fontSize:13, color:'#666'}}>₹{it.price}</div>
            </div>
            <div>
              <button onClick={() => removeFromCart(idx)} style={{padding:'6px 8px'}}>Remove</button>
            </div>
          </div>
        ))}

        {cart.length>0 && (
          <div style={{marginTop:12}}>
            <div style={{display:'flex', gap:8, alignItems:'center'}}>
              <label>Checkout method:</label>
              <select value={checkoutMethod} onChange={e => setCheckoutMethod(e.target.value)}>
                <option value="razorpay">Razorpay (Online)</option>
                <option value="cod">Cash On Delivery</option>
              </select>
            </div>

            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10}}>
              <div style={{fontWeight:600}}>Total</div>
              <div style={{fontWeight:800}}>₹{cart.reduce((s,p)=>s+p.price,0)}</div>
            </div>

            <div style={{marginTop:12, display:'flex', gap:8}}>
              <button onClick={() => { if (checkoutMethod === 'razorpay') payWithRazorpay(); else payWithCOD(); }} style={{padding:'10px 14px', background:'#0f172a', color:'#fff', borderRadius:8}}>
                {loadingPayment ? 'Processing...' : (checkoutMethod === 'razorpay' ? 'Pay with Razorpay' : 'Place COD Order')}
              </button>
              <button onClick={() => alert('Contact: ' + CONTACT)} style={{padding:'10px 14px', borderRadius:8}}>Contact</button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div style={{position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.6)'}} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setSelected(null)}>
            <motion.div style={{background:'#fff', borderRadius:16, maxWidth:900, width:'100%', overflow:'hidden'}} initial={{scale:0.9, y:30}} animate={{scale:1, y:0}} exit={{scale:0.9, y:30}} onClick={(e)=>e.stopPropagation()}>
              <div style={{display:'flex', flexWrap:'wrap'}}>
                <div style={{flex:'1 1 50%'}}>
                  <img src={selected.img} alt={selected.title} style={{width:'100%', height:420, objectFit:'cover'}} />
                </div>
                <div style={{flex:'1 1 50%', padding:20}}>
                  <h3 style={{marginTop:0}}>{selected.title}</h3>
                  <p style={{color:'#666'}}>வகை: {CATEGORIES.find(c=>c.id===selected.category)?.name}</p>
                  <p style={{fontWeight:700, marginTop:10}}>₹{selected.price}</p>
                  <div style={{marginTop:12, display:'flex', gap:8}}>
                    <button onClick={() => { addToCart(selected); setSelected(null); }} style={{padding:'8px 12px', background:'#0f172a', color:'#fff', borderRadius:8}}>Buy / Add to Cart</button>
                    <a href={selected.img} target="_blank" rel="noreferrer" style={{padding:'8px 12px', border:'1px solid #ddd', borderRadius:8}}>Open Full Image</a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer style={{marginTop:28, textAlign:'center', color:'#666'}}>
        <div>{SITE_TITLE} — Srivilliputtur</div>
        <div>Contact: {CONTACT}</div>
      </footer>
    </div>
  );
}
