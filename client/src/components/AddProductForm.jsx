import React, { useState } from 'react';

function AddProductForm({ onProductCreated }) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, price, imageUrl }),
    });
    const product = await res.json();
    onProductCreated(product);
    setTitle('');
    setPrice('');
    setImageUrl('');
  };

  return (
    <form onSubmit={handleSubmit} className="add-product-form">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        required
      />
      <input
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        placeholder="Price"
        required
      />
      <input
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        placeholder="Image URL"
      />
      <button type="submit">Add Product</button>
    </form>
  );
}

export default AddProductForm;
