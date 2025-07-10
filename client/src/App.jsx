import React, { useEffect, useState } from 'react';
import ProductList from './components/ProductList';
import AddProductForm from './components/AddProductForm';
import Search from './pages/Search';
import CategoryPage from './pages/CategoryPage';

function App() {
  const [products, setProducts] = useState([]);
  const [tgReady, setTgReady] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      // Show user-friendly error in Telegram MiniApp
      if (window?.Telegram?.WebApp) {
        window.Telegram.WebApp.showAlert('Ошибка загрузки товаров. Попробуйте позже.');
      }
    }
  };

  useEffect(() => {
    // Initialize Telegram WebApp if available
    const tg = window?.Telegram?.WebApp;
    if (tg) {
      try {
        // Configure Telegram WebApp
        tg.expand(); // Expand to full height
        tg.enableClosingConfirmation(); // Ask before closing
        
        // Set theme colors
        const themeParams = tg.themeParams;
        if (themeParams) {
          document.documentElement.style.setProperty('--tg-theme-bg-color', themeParams.bg_color || '#ffffff');
          document.documentElement.style.setProperty('--tg-theme-text-color', themeParams.text_color || '#000000');
          document.documentElement.style.setProperty('--tg-theme-button-color', themeParams.button_color || '#2481cc');
          document.documentElement.style.setProperty('--tg-theme-button-text-color', themeParams.button_text_color || '#ffffff');
        }
        
        tg.ready();
        setTgReady(true);
        console.log('Telegram WebApp initialized successfully');
      } catch (error) {
        console.error('Failed to initialize Telegram WebApp:', error);
        setTgReady(true); // Continue anyway
      }
    } else {
      setTgReady(true);
    }

    fetchProducts();
  }, []);

  const addProductToState = (product) => {
    setProducts((prev) => [...prev, product]);
  };

  return (
    <div className="container">
      <h1>Marketplace</h1>
      <AddProductForm onProductCreated={addProductToState} />
      <ProductList products={products} />
    </div>
  );
}

export default App;
