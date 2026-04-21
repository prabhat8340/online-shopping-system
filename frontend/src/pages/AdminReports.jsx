import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Filter, Search, Calendar, Package, User as UserIcon, MapPin, Phone } from 'lucide-react';

const AdminReports = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: ''
  });

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchOrders();
      fetchReturns();
    }
  }, [user, filters]);

  const fetchOrders = async () => {
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    try {
      const query = new URLSearchParams(filters).toString();
      const res = await fetch(`http://localhost:5000/api/orders?${query}`, {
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
      const res = await fetch('http://localhost:5000/api/returns', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setReturns(data);
    } catch (err) {
      console.error(err);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
          fetchOrders();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProcessReturn = async (returnId, status) => {
      const adminComment = window.prompt("Enter an optional comment for this decision:");
      if (adminComment === null) return; 

      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      try {
        const res = await fetch(`http://localhost:5000/api/returns/${returnId}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ status, adminComment })
        });
        if (res.ok) {
            fetchReturns();
            fetchOrders(); // Refund status might have changed
        }
      } catch (err) {
          console.error(err);
      }
  };

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  const statuses = ['Ordered', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '2rem' }}>Admin <span className="text-gradient">Reports</span></h1>

      {/* Filters Section */}
      <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Start Date</label>
              <input 
                type="date" 
                value={filters.startDate}
                onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                style={{ width: '100%', padding: '0.6rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white' }}
              />
          </div>
          <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>End Date</label>
              <input 
                type="date" 
                value={filters.endDate}
                onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                style={{ width: '100%', padding: '0.6rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white' }}
              />
          </div>
          <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Status</label>
              <select 
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                style={{ width: '100%', padding: '0.6rem', background: '#1e1e2d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: 'white' }}
              >
                  <option value="">All Statuses</option>
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
          </div>
          <button 
            onClick={() => setFilters({ startDate: '', endDate: '', status: '' })}
            style={{ padding: '0.6rem 1.2rem', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
          >
              Reset
          </button>
      </div>

      <div style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>Order & Delivery Details</h2>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Showing {orders.length} orders</span>
        </div>
        <div className="glass-panel" style={{ padding: '1rem', borderRadius: '1rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1000px' }}>
            <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Order Details</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Products</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Customer Info</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Refund</th>
                </tr>
            </thead>
            <tbody>
                {orders.map(o => (
                <tr key={o._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                        <div style={{ fontWeight: '600', color: 'var(--accent-primary)' }}>{o.readableOrderId || o._id.substring(0, 8)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleString()}</div>
                        <div style={{ marginTop: '0.5rem', fontWeight: '700' }}>${o.totalPrice.toFixed(2)}</div>
                    </td>
                    <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                        {o.orderItems.map((item, idx) => (
                            <div key={idx} style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                                • {item.name} <span style={{ color: 'var(--text-muted)' }}>x{item.quantity}</span> (${item.price})
                            </div>
                        ))}
                    </td>
                    <td style={{ padding: '1rem', verticalAlign: 'top', fontSize: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}><UserIcon size={14}/> {o.user?.name}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}><Phone size={14}/> {o.user?.phone || 'N/A'}</div>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}><MapPin size={14} style={{ marginTop: '3px' }}/> <span style={{ fontSize: '0.8rem' }}>{o.deliveryAddress}</span></div>
                    </td>
                    <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                        <select 
                            value={o.orderStatus} 
                            onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                            style={{ padding: '0.4rem', borderRadius: '0.25rem', background: '#1e1e2d', border: '1px solid rgba(255,255,255,0.1)', color: 'white', fontSize: '0.85rem' }}
                        >
                            {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </td>
                    <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                        <span style={{ padding: '0.2rem 0.5rem', borderRadius: '1rem', fontSize: '0.75rem', background: o.refundStatus === 'Processed' ? 'rgba(34, 197, 94, 0.2)' : o.refundStatus === 'Pending' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(255,255,255,0.05)', color: o.refundStatus === 'Processed' ? '#4ade80' : o.refundStatus === 'Pending' ? '#facc15' : 'var(--text-muted)' }}>
                            {o.refundStatus || 'N/A'}
                        </span>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Returns Processing</h2>
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '1rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Order ID</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Customer</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Product</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Reason</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Status</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Actions</th>
                </tr>
            </thead>
            <tbody>
                {returns.map(r => (
                <tr key={r._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{r.order?.readableOrderId || r.order}</td>
                    <td style={{ padding: '1rem' }}>{r.user?.name}</td>
                    <td style={{ padding: '1rem' }}>{r.product?.name}</td>
                    <td style={{ padding: '1rem' }}>{r.reason}</td>
                    <td style={{ padding: '1rem' }}>
                        <span style={{ padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.85rem', background: r.status === 'Approved' ? 'rgba(34, 197, 94, 0.2)' : r.status === 'Rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(234, 179, 8, 0.2)', color: r.status === 'Approved' ? '#4ade80' : r.status === 'Rejected' ? '#f87171' : '#facc15' }}>
                            {r.status}
                        </span>
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                        {r.status === 'Pending' && (
                            <>
                                <button onClick={() => handleProcessReturn(r._id, 'Approved')} style={{ padding: '0.4rem 0.75rem', background: '#22c55e', color: 'white', border: 'none', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.8rem' }}>Approve</button>
                                <button onClick={() => handleProcessReturn(r._id, 'Rejected')} style={{ padding: '0.4rem 0.75rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.8rem' }}>Reject</button>
                            </>
                        )}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
