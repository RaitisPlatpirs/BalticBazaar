import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { API } from '../api';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import { fixUrl } from '../utils/fixUrl';
import 'swiper/css';
import 'swiper/css/pagination';
import './Home.css';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const location = useLocation();
  const [banners, setBanners] = useState([]);

  const [latest, setLatest] = useState([]);
  const [topSales, setTopSales] = useState([]);

  useEffect(() => {
    const loadData = () => {
      const selected = localStorage.getItem('country') || 'BA';
      const countryParamStr = selected==='BA' ? '' : `&country=${selected}`;
      console.log('Country filter', selected, countryParamStr);
      
      fetch(`${API}/api/banners`).then(r => r.json()).then(setBanners);
      fetch(`${API}/api/products?sort=createdAt&limit=20${countryParamStr}`).then(r => r.json()).then(setLatest);
      fetch(`${API}/api/products?sort=sales_count&limit=20${countryParamStr}`).then(r => r.json()).then(setTopSales);
    };

    loadData(); // initial fetch

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('popstate', loadData);
    const countryListener = () => loadData();
    window.addEventListener('countryChanged', countryListener);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('popstate', loadData);
      window.removeEventListener('countryChanged', countryListener);
    };

  },[location.key]);

  // mock data if API returns empty
  const mockProducts = Array.from({ length: 3 }).map((_, i) => ({
    id: `mock${i}`,
    title: `Товар ${i + 1}`,
    price: (i + 1) * 1000,
    Images: [{ url: 'https://cdn.tehnoezh.ua/0/0/0/0/4/4/5/6/3/000044563_545_545.jpeg' }],
  }));

  const latestItems = latest.length ? latest : mockProducts;
  const topItems = topSales.length ? topSales : mockProducts;

  const renderRow = (title, items) => (
    <section>
      <h2>{title}</h2>
      <div className="h-scroll">
        {items.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );

  return (
    <div className="home-page">
            
      <Swiper
        className="banner-swiper"
        autoplay={{ delay: 4000 }}
        loop
        pagination={{ clickable: true }}
        modules={[Pagination, Autoplay]}
      >
        {banners.map(b => (
          <SwiperSlide key={b.id}>
            <img className="banner-img" src={fixUrl(b.image_url)} alt="banner" />
          </SwiperSlide>
        ))}
      </Swiper>

      {renderRow('Топ товары', topItems)}
      {renderRow('Новое', latestItems)}
    </div>
  );
}
