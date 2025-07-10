import React, { useEffect, useState } from 'react';
import { API } from '../api';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { fixUrl } from '../utils/fixUrl';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(() => history.state?.usr?.product || null);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      if (product) return;
      try {
        const res = await fetch(`${API}/api/products/${id}`);
        if (!res.ok) throw new Error('Network');
        const data = await res.json();
        setProduct(data);

      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, [id]);

  // register unique view
  useEffect(() => {
    if (!product || !product.id) return;
    let uid = localStorage.getItem('uid');
    if (!uid) {
      uid = Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('uid', uid);
    }
    const viewedKey = `viewed_${product.id}`;
    fetch(`${API}/api/products/${product.id}/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: uid }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.views !== undefined) {
          setProduct(p => ({ ...p, views: data.views }));
        }
        localStorage.setItem(viewedKey, '1');
      })
      .catch(() => {});
  }, [product]);

  if (!product) {
    return <p style={{ textAlign: 'center', marginTop: 40 }}>Загрузка...</p>;
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button className="back-btn" onClick={() => navigate(-1)}>‹ Назад</button>
        <button className="more-btn">⋯</button>
      </div>

      <nav className="breadcrumb">
        <Link to="/">Главная</Link>
        <span className="sep">/</span>
        <span>{product.Category?.name || 'Категория'}</span>
        <span className="sep">/</span>
        <span className="current">{product.title}</span>
      </nav>

      <Swiper className="detail-swiper" pagination={{ clickable: true }} modules={[Pagination]}>
        {product.Images && product.Images.length ? (
          product.Images.map((img) => (
            <SwiperSlide key={img.id || img.url}>
              <img src={fixUrl(img.url)} alt="photo" />
            </SwiperSlide>
          ))
        ) : (
          <SwiperSlide>
            <img src="https://via.placeholder.com/600x400?text=No+Image" alt="placeholder" />
          </SwiperSlide>
        )}
      </Swiper>

      <h2 className="detail-title">{product.title}</h2>
      <p className="detail-desc">{product.description || 'Это пример подробного описания товара. Здесь продавец может рассказать о характеристиках, состоянии и других важных деталях.'}</p>
      <div className="detail-price">
        {product.price} €</div>
    </div>
  );
}
