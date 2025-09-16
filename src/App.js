import React, { useState, useEffect } from 'react';
import './App.css';

// Import components
import Dashboard from './Dashboard';
import ProductList from './ProductList';
import ProductForm from './ProductForm';
import LowStockAlert from './LowStockAlert';
import Navigation from './Navigation';
import SalesModule from './SalesModule';
import Customer from './Customer';
import Reports from './Reports';

const App = () => {
  // State to manage current page/view
  const [currentPage, setCurrentPage] = useState('dashboard');
  // State for editing product
  const [editProduct, setEditProduct] = useState(null);
  // State to toggle product form visibility
  const [showProductForm, setShowProductForm] = useState(false);
  // State for product list (trigger refetch)
  const [productsVersion, setProductsVersion] = useState(0);
  // State for products data
  const [products, setProducts] = useState([]);

  // Handlers for navigation
  const handleNavigation = (page) => {
    setCurrentPage(page);
    setEditProduct(null);
    setShowProductForm(false);
  };

  // Handlers for adding/editing products
  const handleAddProduct = () => {
    setEditProduct(null);
    setShowProductForm(true);
  };

  const handleEditProduct = (product) => {
    setEditProduct(product);
    setShowProductForm(true);
  };

  // Handle save (add or update) product
  const handleSaveProduct = (productData) => {
    if (editProduct) {
      // Update existing product
      fetch(`http://localhost:3001/products/${editProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      })
        .then((response) => response.json())
        .then((data) => {
          alert('Product updated!');
          setShowProductForm(false);
          setProductsVersion((prev) => prev + 1);
        })
        .catch((error) => console.error('Error updating product:', error));
    } else {
      // Add new product
      fetch('http://localhost:3001/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      })
        .then((response) => response.json())
        .then((data) => {
          alert('Product added!');
          setShowProductForm(false);
          setProductsVersion((prev) => prev + 1);
        })
        .catch((error) => console.error('Error adding product:', error));
    }
  };

  // Handle delete product
  const handleDeleteProduct = (productId) => {
    fetch(`http://localhost:3001/products/${productId}`, {
      method: 'DELETE',
    })
      .then((response) => response.json())
      .then((data) => {
        alert('Product deleted!');
        setProductsVersion((prev) => prev + 1);
      })
      .catch((error) => console.error('Error deleting product:', error));
  };

  // Fetch products data
  useEffect(() => {
    fetch('http://localhost:3001/products')
      .then((response) => response.json())
      .then((data) => {
        setProducts(data);
      })
      .catch((error) => console.error('Error fetching products:', error));
  }, [productsVersion]);

  // Render based on current page
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard products={products} />;
      case 'products':
        if (showProductForm) {
          return (
            <ProductForm
              initialData={editProduct}
              onSave={handleSaveProduct}
              onCancel={() => setShowProductForm(false)}
            />
          );
        } else {
          return (
            <>
              <button onClick={handleAddProduct}>Add Product</button>
              <ProductList
                key={productsVersion}
                products={products}
                onEdit={handleEditProduct}
                onDelete={handleDeleteProduct}
              />
            </>
          );
        }
      case 'sales':
        return <SalesModule />;
      case 'alerts':
        return <LowStockAlert />;
      case 'customers':
        return <Customer />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard products={products} />;
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Wings Cafe Inventory Management</h1>
      <Navigation
        currentPage={currentPage}
        setCurrentPage={handleNavigation}
        pages={[
          'dashboard',
          'products',
          'sales',
          'alerts',
          'customers',
          'reports',
        ]}
      />
      <hr />
      {renderPage()}
    </div>
  );
};

export default App;