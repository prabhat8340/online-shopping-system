import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, ShoppingBag, User, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { itemsCount } = useCart();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="text-gradient" style={{ fontSize: '1.5rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShoppingBag size={28} color="#818cf8" />
          Lumina
        </Link>
        
        <div className="nav-links">
          <Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link>
          <Link to="/products" className={`nav-link ${isActive('/products')}`}>Products</Link>
          {user && user.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" className={`nav-link ${isActive('/admin/dashboard')}`}>Products (Admin)</Link>
              <Link to="/admin/reports" className={`nav-link ${isActive('/admin/reports')}`}>Reports (Admin)</Link>
            </>
          )}
          {user && user.role === 'customer' && (
            <Link to="/myorders" className={`nav-link ${isActive('/myorders')}`}>My Orders</Link>
          )}
          
          <Link to="/cart" className="cart-icon-wrapper" style={{ marginRight: '1rem' }}>
            <ShoppingCart size={20} />
            {itemsCount > 0 && (
              <span className="cart-badge">{itemsCount}</span>
            )}
          </Link>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={16} /> {user.name} ({user.role})
              </span>
              <button 
                onClick={handleLogout}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
