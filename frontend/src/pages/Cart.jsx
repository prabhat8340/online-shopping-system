import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('Online Payment');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!address) {
      setError('Please provide a delivery address');
      return;
    }

    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      // Simulate success for demo unless user wants to fail it
      const paymentSimulateSuccess = true; 

      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderItems: cartItems,
          deliveryAddress: address,
          paymentMethod,
          paymentSimulateSuccess
        })
      });

      if (res.ok) {
        setOrderSuccess(true);
        clearCart();
      } else {
        const errorData = await res.json();
        setError(errorData.message || 'Checkout failed');
      }
    } catch (err) {
      setError('An error occurred during checkout.');
    }
  };

  if (orderSuccess) {
    return (
      <div className="container animate-fade-in" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: '2rem', background: 'rgba(74, 222, 128, 0.1)', borderRadius: '50%', marginBottom: '2rem' }}>
          <CheckCircle size={64} color="#4ade80" />
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '1rem' }}>Order Placed Successfully!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Thank you for shopping with us. Your order is being processed.</p>
        <Link to="/products" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container animate-fade-in" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', padding: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', marginBottom: '2rem' }}>
          <ShoppingBag size={64} color="var(--text-muted)" />
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '1rem' }}>Your cart is empty</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="btn-primary">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '2rem' }}>Shopping <span className="text-gradient">Cart</span></h1>
      
      <div className="cart-layout">
        <div className="cart-items-list">
          {cartItems.map(item => (
            <div key={item.id} className="glass-panel cart-item">
              <img src={item.image} alt={item.name} className="cart-item-image" loading="lazy" />
              
              <div className="cart-item-details">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 className="cart-item-title">{item.name}</h3>
                    <p className="cart-item-price">${item.price.toFixed(2)}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="remove-btn" title="Remove item">
                    <Trash2 size={20} />
                  </button>
                </div>
                
                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="qty-btn" disabled={item.quantity <= 1}>
                      <Minus size={16} />
                    </button>
                    <span style={{ fontWeight: '500', width: '24px', textAlign: 'center' }}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="qty-btn">
                      <Plus size={16} />
                    </button>
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '1.125rem' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="glass-panel cart-summary">
          <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>Order Summary</h3>
          
          <div className="summary-row">
            <span>Subtotal</span>
            <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>${cartTotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <span>Calculated at checkout</span>
          </div>
          
          <div className="summary-total">
            <span>Total</span>
            <span className="text-gradient">${cartTotal.toFixed(2)}</span>
          </div>

          {!checkoutMode ? (
            <button onClick={() => setCheckoutMode(true)} className="btn-primary btn-full" style={{ padding: '1rem', fontSize: '1.125rem' }}>
              Proceed to Checkout <ArrowRight size={20} style={{ marginLeft: '0.5rem' }} />
            </button>
          ) : (
            <div style={{ marginTop: '1.5rem', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '0.75rem' }}>
              <h4 style={{ marginBottom: '1rem' }}>Checkout Details</h4>
              {error && <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Delivery Address</label>
                <textarea 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  rows="3" 
                  required
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', resize: 'vertical' }}
                />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Payment Method</label>
                <select 
                  value={paymentMethod} 
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: '#1e1e2d', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
                >
                  <option value="Online Payment">Mock Online Payment</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => setCheckoutMode(false)} className="btn-primary" style={{ flex: 1, background: 'transparent', border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button>
                <button onClick={handleCheckout} className="btn-primary" style={{ flex: 2 }}>Confirm Order</button>
              </div>
            </div>
          )}
          
          {!checkoutMode && (
             <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
               Secure checkout
             </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
