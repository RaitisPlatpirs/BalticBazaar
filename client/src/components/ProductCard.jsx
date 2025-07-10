import React, { useEffect, useState } from 'react';
import { fixUrl } from '../utils/fixUrl';
import { API } from '../api';
import { Link } from 'react-router-dom';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const [views, setViews] = useState(product.views || 0);

  // keep state in sync if parent passes updated views
  useEffect(() => {
    if (product.views !== undefined) setViews(product.views);
  }, [product.views]);

  // Получаем актуальное число просмотров, но НЕ увеличиваем
  useEffect(() => {
    if (!product.id) return;
    const fetchViews = () => {
      fetch(`${API}/api/products/${product.id}`)
        .then(r => r.json())
        .then(d => {
          if (d.views !== undefined) setViews(d.views);
        })
        .catch(() => {});
    };
    fetchViews(); // initial
    window.addEventListener('focus', fetchViews);
    window.addEventListener('popstate', fetchViews);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') fetchViews();
    });
    return () => {
      window.removeEventListener('focus', fetchViews);
      window.removeEventListener('popstate', fetchViews);
      document.removeEventListener('visibilitychange', fetchViews);
    };
  }, [product.id]);

  return (
    <Link
      to={`/product/${product.id || 'mock'}`}
      state={{ product }}
      className="product-card"
    >
      {product.Images && product.Images[0] && (
        <img src={fixUrl(product.Images[0].url)} alt={product.title} />
      )}
      <div className="view-counter">
        <span className="eye">👁️</span>
        <span className="count">{views}</span>
      </div>
      <h3 className="title">{product.title}</h3>
      <p className="price">{product.price} €</p>
    </Link>
  );
}