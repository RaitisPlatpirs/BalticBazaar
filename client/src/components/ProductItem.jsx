import React from 'react';

function ProductItem({ product }) {
  const handleBuy = async () => {
    const user = window?.Telegram?.WebApp?.initDataUnsafe?.user;
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: product.id, user }),
    });
    alert('Order placed!');
  };

  return (
    <div className="product-item">
      {product.imageUrl && <img src={product.imageUrl} alt={product.title} />}
      <h3>{product.title}</h3>
      <p>${product.price}</p>
      <button onClick={handleBuy}>Buy</button>
    </div>
  );
}

export default ProductItem;
