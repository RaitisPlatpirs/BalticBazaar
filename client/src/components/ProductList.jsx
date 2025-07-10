import React from 'react';
import ProductItem from './ProductItem';

function ProductList({ products }) {
  if (!products.length) return <p>No products yet.</p>;
  return (
    <div className="product-list">
      {products.map((p) => (
        <ProductItem key={p.id} product={p} />
      ))}
    </div>
  );
}

export default ProductList;
