import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent navigating if wrapped in a link somehow
    addToCart(product);
  };

  return (
    <div className="glass-panel product-card animate-fade-in">
      <div className="product-image-container">
        <img src={product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/300?text=No+Image'} alt={product.name} className="product-image" loading="lazy" />
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-title">{product.name}</h3>
        <p className="product-price">${(product.pricing?.finalPrice || product.pricing?.baseCost || 0).toFixed(2)}</p>
        <p style={{ fontSize: '0.8rem', color: product.stockQuantity > 0 ? '#4ade80' : '#f87171', marginBottom: '0.5rem' }}>
          {product.stockStatus}
        </p>
        <div className="product-actions">
          <button onClick={handleAddToCart} className="btn-primary btn-full" disabled={product.stockQuantity === 0} style={{ opacity: product.stockQuantity === 0 ? 0.5 : 1 }}>
            <ShoppingCart size={18} />
            {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
