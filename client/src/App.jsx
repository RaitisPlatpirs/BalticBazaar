import React, { useEffect, useState } from 'react';
import ProductList from './components/ProductList';
import AddProductForm from './components/AddProductForm';
import Search from './pages/Search';
import CategoryPage from './pages/CategoryPage';

const tg = window?.Telegram?.WebApp;

function App() {
  const [products, setProducts] = useState([]);

  const fetchProducts = async () => {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
    if (tg) tg.ready();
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
