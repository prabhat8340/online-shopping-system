import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const CustomerOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [returnProductId, setReturnProductId] = useState(null);
  const [returnOrderId, setReturnOrderId] = useState(null);
  const [returnReason, setReturnReason] = useState('');

  useEffect(() => {
    if (user) {
      fetchOrders();
      fetchReturns();
    }
  }, [user]);

  const fetchOrders = async () => {
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    try {
      const res = await fetch('http://localhost:5000/api/orders/myorders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReturns = async () => {
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    try {
      const res = await fetch('http://localhost:5000/api/returns/myreturns', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setReturns(data);
    } catch (err) {
      console.error(err);
    }
  };

  const initiateReturn = (orderId, productId) => {
    setReturnOrderId(orderId);
    setReturnProductId(productId);
  };

  const submitReturn = async (e) => {
    e.preventDefault();
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    try {
      const res = await fetch('http://localhost:5000/api/returns', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
            orderId: returnOrderId,
            productId: returnProductId,
            reason: returnReason
        })
      });

      if (res.ok) {
          fetchReturns();
          setReturnOrderId(null);
          setReturnProductId(null);
          setReturnReason('');
          alert('Return Request Submitted');
      } else {
          const errData = await res.json();
          alert(errData.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchOrders();
        alert('Order cancelled successfully');
      } else {
        const errData = await res.json();
        alert(errData.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '2rem' }}>My <span className="text-gradient">Orders</span></h1>

      {orders.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', borderRadius: '1rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>You have no orders yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map(order => (
            <div key={order._id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-primary)' }}>{order.readableOrderId || order._id}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Placed on: {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', background: order.orderStatus === 'Delivered' ? 'rgba(34, 197, 94, 0.2)' : order.orderStatus === 'Cancelled' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(99, 102, 241, 0.2)', color: order.orderStatus === 'Delivered' ? '#4ade80' : order.orderStatus === 'Cancelled' ? '#f87171' : '#818cf8', fontWeight: '600' }}>
                        {order.orderStatus}
                      </span>
                      {order.refundStatus && order.refundStatus !== 'N/A' && (
                        <span style={{ padding: '0.25rem 0.75rem', borderRadius: '2rem', fontSize: '0.75rem', background: 'rgba(234, 179, 8, 0.2)', color: '#facc15', fontWeight: '600' }}>
                            Refund: {order.refundStatus}
                        </span>
                      )}
                  </div>
                  <h3 style={{ color: 'white' }}>${order.totalPrice.toFixed(2)}</h3>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {order.orderItems.map(item => (
                        <div key={item._id || item.product} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <img src={item.image} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '0.5rem' }} />
                            <div style={{ flex: 1 }}>
                                <h4 style={{ fontSize: '0.95rem' }}>{item.name}</h4>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Qty: {item.quantity} | ${item.price.toFixed(2)}</p>
                            </div>
                            {order.orderStatus === 'Delivered' && (
                                <button className="btn-primary" onClick={() => initiateReturn(order._id, item.product)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                                    Return
                                </button>
                            )}
                        </div>
                    ))}
                </div>
              </div>
              
              {order.orderStatus === 'Ordered' && (
                  <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => cancelOrder(order._id)}
                        style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)', cursor: 'pointer', fontSize: '0.85rem' }}
                      >
                          Cancel Order
                      </button>
                  </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Return Requests Log */}
      {returns.length > 0 && (
          <>
            <h2 style={{ fontSize: '2rem', fontWeight: '700', margin: '3rem 0 1.5rem' }}>My <span className="text-gradient">Returns</span></h2>
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '1rem', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Product</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Reason</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Status</th>
                    <th style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Admin Note</th>
                    </tr>
                </thead>
                <tbody>
                    {returns.map(r => (
                    <tr key={r._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{r.product?.name || 'Unknown'}</td>
                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{r.reason}</td>
                        <td style={{ padding: '1rem' }}>
                        <span style={{ padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.75rem', background: r.status === 'Approved' ? 'rgba(34, 197, 94, 0.2)' : r.status === 'Rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(234, 179, 8, 0.2)', color: r.status === 'Approved' ? '#4ade80' : r.status === 'Rejected' ? '#f87171' : '#facc15', fontWeight: '600' }}>
                            {r.status}
                        </span>
                        </td>
                        <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{r.adminComment || '-'}</td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
          </>
      )}

      {/* Return Modal */}
      {returnOrderId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem', width: '100%', maxWidth: '500px', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Request Return</h2>
            <form onSubmit={submitReturn} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Reason for Return</label>
                <textarea required rows="4" value={returnReason} onChange={e => setReturnReason(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', resize: 'none' }} placeholder="Why are you returning this product?" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" onClick={() => setReturnOrderId(null)} style={{ padding: '0.6rem 1.2rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'white', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ padding: '0.6rem 1.2rem' }}>Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerOrders;
