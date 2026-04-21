import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Tag } from 'lucide-react';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        const data = await res.json();
        
        // Extract unique categories and one representative image for each
        const catMap = {};
        data.forEach(p => {
          if (!catMap[p.category]) {
            catMap[p.category] = p.images && p.images[0] ? p.images[0] : 'https://via.placeholder.com/400x300?text=' + p.category;
          }
        });

        const catList = Object.keys(catMap).map(name => ({
          name,
          image: catMap[name]
        }));

        setCategories(catList);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="home-page animate-fade-in">
      <div className="container">
        <header className="page-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <span style={{ 
              background: 'rgba(99, 102, 241, 0.1)', 
              color: 'var(--primary-color)', 
              padding: '0.5rem 1rem', 
              borderRadius: '2rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem'
            }}>
              <Star size={16} fill="currentColor" /> Premium Shopping Experience
            </span>
          </div>
          <h1 className="page-title">Discover <span className="text-gradient">Extraordinary</span> Products</h1>
          <p className="page-subtitle">Curated collections of premium electronics and accessories designed to elevate your everyday lifestyle.</p>
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <Link to="/products" className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
              Shop Now <ArrowRight size={20} />
            </Link>
          </div>
        </header>

        <section style={{ padding: '4rem 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', fontWeight: '700' }}>Shop by <span className="text-gradient">Category</span></h2>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Explore our hand-picked collections across various categories.</p>
            </div>
            <Link to="/products" className="text-gradient" style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              View All Products <ArrowRight size={16} />
            </Link>
          </div>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Discovering categories...</div>
          ) : (
            <div className="grid-3">
              {categories.map(category => (
                <Link 
                  to={`/products?category=${encodeURIComponent(category.name)}`} 
                  key={category.name}
                  className="glass-panel category-card animate-fade-in"
                  style={{ 
                    overflow: 'hidden', 
                    borderRadius: '1.5rem',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
                    <img 
                      src={category.image} 
                      alt={category.name} 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease' 
                      }} 
                      onMouseOver={(e) => e.target.style.transform = 'scale(1.1)'}
                      onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                    />
                    <div style={{ 
                      position: 'absolute', 
                      inset: 0, 
                      background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%)', 
                      display: 'flex', 
                      alignItems: 'flex-end', 
                      padding: '1.5rem' 
                    }}>
                      <div style={{ color: 'white' }}>
                        <span style={{ 
                          background: 'var(--primary-color)', 
                          fontSize: '0.75rem', 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '0.25rem',
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          marginBottom: '0.5rem',
                          display: 'inline-block'
                        }}>
                          Collection
                        </span>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{category.name}</h3>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Home;
