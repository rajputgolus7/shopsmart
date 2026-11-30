import React, { useRef, useState, useEffect } from 'react';

const limit = 30;

const Infinitescrolling = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(null);

  const loadingRef = useRef(null);
  const moreData = total === null || skip < total;

  async function loadingData() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`https://dummyjson.com/products?limit=${limit}&skip=${skip}`);
      if (!res.ok) throw new Error('Request Failed');

      const data = await res.json();
      setProducts((prev) => [...prev, ...data.products]);
      setSkip((prev) => prev + limit);
      setTotal(data.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (loading || error || !moreData || !loadingRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadingData();
        }
      },
      { rootMargin: '0px 0px 50px 0px' }
    );

    observer.observe(loadingRef.current);
    return () => observer.disconnect();
  }, [skip, loading, moreData, error]);

  return (
    <>
      <h1>Infinite Scrolling</h1>
      <ol>
        {products.map((item) => (
          <li key={item.id}>{item.title}</li>
        ))}
      </ol>

      {error && (
        <p>
          Failed: {error} <button onClick={loadingData}>Retry</button>
        </p>
      )}

      <div ref={loadingRef}>
        {loading && 'Loading...'}
        {!moreData && <p>No more products</p>}
      </div>
    </>
  );
};

export default Infinitescrolling;
