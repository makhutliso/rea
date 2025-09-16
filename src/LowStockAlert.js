// LowStockAlert.js
import React, { useEffect, useState } from 'react';

const LowStockAlert = () => {
  const [lowStockProducts, setLowStockProducts] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/products')
      .then(res => res.json())
      .then(data => {
        const lowStock = data.filter(p => p.quantity <= 5); // threshold
        setLowStockProducts(lowStock);
      })
      .catch(err => console.error('Error fetching products:', err));
  }, []);

  if (lowStockProducts.length === 0) {
    return <p>No low stock alerts.</p>;
  }

  return (
    <div>
      <h2>Low Stock Alerts</h2>
      <ul>
        {lowStockProducts.map(product => (
          <li key={product.id}>
            {product.name} - Quantity: {product.quantity}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LowStockAlert;