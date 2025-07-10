import React, { useEffect, useState } from 'react';
import { API } from '../api';
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

export default function CategoryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const loadData = () => {
    if (!slug) return;
    const params = new URLSearchParams();
    params.append('sub', decodeURIComponent(slug));
    const selected = localStorage.getItem('country') || 'BA';
    if (selected !== 'BA') params.append('country', selected);
    fetch(`${API}/api/products?${params.toString()}`)
      .then(r => r.json())
      .then(setProducts)
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
    window.addEventListener('countryChanged', loadData);
    return () => window.removeEventListener('countryChanged', loadData);
  }, [slug]);

  const title = decodeURIComponent(slug);

  return (
    <div className="category-page">
      <header className="category-header">
        <button className="back-btn" onClick={() => navigate(-1)}>‹ Назад</button>
        <h2>{title}</h2>
      </header>

      <div className="results">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
        {!products.length && <EmptyState />}
      </div>
    </div>
  );
}
