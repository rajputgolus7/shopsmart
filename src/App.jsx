import React, { useEffect, useState, useRef } from 'react';
import ProductCard from './components/ProductCard';

const LIMIT = 30;

function App() {
  const [products, setProducts] = useState([]);
  const [skip, setSkip] = useState(20);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const loadingRef = useRef(null);
  const moreData = total === null || skip < total;

  async function loadProducts() {
    if (loading || !moreData) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`https://dummyjson.com/products?limit=${LIMIT}&skip=${skip}`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();

      setProducts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNewProducts = data.products.filter((p) => !existingIds.has(p.id));
        return [...prev, ...uniqueNewProducts];
      });

      setSkip((prev) => prev + LIMIT);
      setTotal(data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (loading || error || !moreData || !loadingRef.current || search.trim() !== '') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadProducts();
        }
      },
      { rootMargin: '0px 0px 100px 0px' }
    );

    observer.observe(loadingRef.current);
    return () => observer.disconnect();
  }, [skip, loading, moreData, error, search]);

  const handleAddToCart = (item) => {
    setCart((prevCart) => {
      const existing = prevCart.find((p) => p.id === item.id);
      if (existing) {
        return prevCart.map((p) =>
          p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
    setShowCart(false);
  };

  const handleRemoveFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const handleQuantityChange = (id, change) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + change } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase().trim();
    return (
      product.title.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term) ||
      (product.brand && product.brand.toLowerCase().includes(term))
    );
  });

  return (
    <div className="app">
      <div className="navbar">
        <img
          src="https://cdn-icons-png.flaticon.com/512/3081/3081648.png"
          alt="ShopSmart Logo"
          className="logo"
        />
        <span className="heading">ShopSmart</span>
        <span
          className="cartlogo"
          onClick={() => setShowCart(!showCart)}
          style={{ cursor: 'pointer' }}
        >
          <img
            src="https://uxwing.com/wp-content/themes/uxwing/download/e-commerce-currency-shopping/shopping-cart-white-icon.png"
            alt="Cart"
            className="img-cart"
          />
        </span>
        <span
          className="text"
          onClick={() => setShowCart(!showCart)}
          style={{ cursor: 'pointer' }}
        >
          Cart ({cartCount})
        </span>
        <span className="text normal">
          <input
            type="text"
            placeholder="Search loaded products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </span>
        <span className="text">Search</span>
        <span className="text normal">Golu Kumar Singh</span>
      </div>

      {showCart && (
        <div className="cart-container">
          <h2>Your Shopping Cart</h2>
          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.title} width="60" />
                  <div>
                    <h4>{item.title}</h4>
                    <p>Price: ${item.price}</p>
                    <div>
                      <button onClick={() => handleQuantityChange(item.id, -1)}>-</button>
                      <span style={{ margin: '0 12px' }}>{item.quantity}</span>
                      <button onClick={() => handleQuantityChange(item.id, 1)}>+</button>
                    </div>
                  </div>
                  <button onClick={() => handleRemoveFromCart(item.id)}>Remove</button>
                </div>
              ))}
              <h3>Total: ${cartTotal.toFixed(2)}</h3>
              <p>Total Items: {cartCount}</p>
            </>
          )}
          <button onClick={() => setShowCart(false)}>Proceed to checkout</button>
        </div>
      )}

      <div className="products">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.thumbnail,
                category: product.category,
                rating: product.rating,
              }}
              onAddToCart={handleAddToCart}
            />
          ))
        ) : (
          !loading && <h2>No products found.</h2>
        )}
      </div>

      <div ref={loadingRef} style={{ textAlign: 'center', padding: '20px' }}>
        {loading && <p>Loading more products...</p>}
        {error && (
          <p>
            Failed: {error} <button onClick={loadProducts}>Retry</button>
          </p>
        )}
        {!moreData && <p>You have reached the end of the catalog.</p>}
      </div>
    </div>
  );
}

export default App;
