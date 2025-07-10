import React, { Suspense, lazy } from 'react';

import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import CountrySelector from './components/CountrySelector';
import SellBanner from './components/SellBanner';
import LanguageSelector from './components/LanguageSelector';


const Home = lazy(() => import('./pages/Home'));
const Search = lazy(() => import('./pages/Search'));
const Create = lazy(() => import('./pages/Create'));
const Profile = lazy(() => import('./pages/Profile'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));

function AppRoutes() {
  const location = useLocation();
  const hideHeader = location.pathname.startsWith('/product/') || location.pathname.startsWith('/search') || location.pathname.startsWith('/create');
  const hideBanner = location.pathname.startsWith('/product/') || location.pathname.startsWith('/create');
  return (
    <>
      {!hideHeader && (
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px' }}>
        <CountrySelector />
        
        <LanguageSelector />
      </header>
      )}
      {!hideBanner && <SellBanner />}
      <div>
        <Suspense fallback={<p>Loading...</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/create" element={<Create />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      <BottomNav />
    </>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
