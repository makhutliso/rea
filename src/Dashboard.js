import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalSales, setTotalSales] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState([]);
  const [productData, setProductData] = useState([]);
  const [customerData, setCustomerData] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSale, setSelectedSale] = useState(null);

  const customersEndpoint = 'http://localhost:3001/customers';
  const productsEndpoint = 'http://localhost:3001/products';
  const salesEndpoint = 'http://localhost:3001/sales';

  // Fetch data functions
  const fetchCustomers = async () => {
    try {
      const response = await fetch(customersEndpoint);
      const data = await response.json();
      setTotalCustomers(data.length);
      setCustomerData(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(productsEndpoint);
      const data = await response.json();
      setTotalProducts(data.length);
      const lowStock = data.filter((product) => product.quantity < 5).length;
      setLowStockProducts(lowStock);
      setProductData(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchSales = async () => {
    try {
      const response = await fetch(salesEndpoint);
      const data = await response.json();
      setTotalSales(data.length);
      const salesDataWithQuantity = data.map((sale) => ({
        id: sale.id,
        date: sale.date,
        quantitySold: sale.quantity,
        productName: sale.productName,
        customerName: sale.customerName,
      }));
      setSalesData(salesDataWithQuantity);
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  useEffect(() => {
    Promise.all([fetchCustomers(), fetchProducts(), fetchSales()]).then(() => {
      setLoading(false);
    });
  }, []);

  const handleCustomerDetails = (customer) => {
    setSelectedCustomer(customer);
  };

  const handleProductDetails = (product) => {
    setSelectedProduct(product);
    console.log('Selected Product:', product);
  };

  const handleSalesDetails = (sale) => {
    const product = productData.find(
      (p) => p.name === sale.productName
    );
    const remainingQuantity = product ? product.quantity - sale.quantity : 0;
    setSelectedSale({
      id: sale.id,
      date: sale.date,
      productName: sale.productName,
      quantitySold: sale.quantitySold,
      remainingQuantity: isNaN(remainingQuantity) ? 0 : remainingQuantity,
      customerName: sale.customerName,
    });
  };

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    // Removed backgroundImage style
    <section className="dashboard-container" style={{ padding: '40px 20px' }}>
      {/* Heading */}
      <h2 className="section-header">WiNgS DaShBoArD</h2>

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="card">
          <h3>ToTaL cUsToMeRs</h3>
          <div className="content">
            <h2>{totalCustomers}</h2>
          </div>
        </div>
        <div className="card">
          <h3>ToTaL pRoDuCtS</h3>
          <div className="content">
            <h2>{totalProducts}</h2>
          </div>
        </div>
        <div className="card">
          <h3>ToTaL sAlEs</h3>
          <div className="content">
            <h2>{totalSales}</h2>
          </div>
        </div>
        <div className="card">
          <h3>LoW StOcK PrOdUcTs</h3>
          <div className="content">
            <h2>{lowStockProducts}</h2>
          </div>
        </div>
      </div>

      {/* Customer List */}
      <div className="customer-list">
        <h3>Customer List</h3>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Customer Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customerData.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.name}</td>
                <td>{customer.email}</td>
                <td>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleCustomerDetails(customer)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {selectedCustomer && (
          <div className="customer-details">
            <h3>Customer Details</h3>
            <p>Customer ID: {selectedCustomer.id}</p>
            <p>Customer Name: {selectedCustomer.name}</p>
            <p>Email: {selectedCustomer.email}</p>
          </div>
        )}
      </div>

      {/* Product List */}
      <div className="product-list">
        <h3>Product List</h3>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>Product ID</th>
              <th>Product Name</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {productData.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.quantity}</td>
                <td>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleProductDetails(product)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {selectedProduct && (
          <div className="product-details">
            <h3>Product Details</h3>
            <p>Product ID: {selectedProduct.id}</p>
            <p>Product Name: {selectedProduct.name}</p>
            <p>Category: {selectedProduct.category}</p>
            <p>Description: {selectedProduct.description}</p>
            <p>Quantity: {selectedProduct.quantity}</p>
            <p>Price: {selectedProduct.price}</p>
          </div>
        )}
      </div>

      {/* Sales List */}
      <div className="sales-list">
        <h3>Sales List</h3>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>Sales ID</th>
              <th>Date</th>
              <th>Quantity Sold</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {salesData.map((sale) => (
              <tr key={sale.id}>
                <td>{sale.id}</td>
                <td>{sale.date}</td>
                <td>{sale.quantitySold}</td>
                <td>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleSalesDetails(sale)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {selectedSale && (
          <div className="sales-details">
            <h3>Sales Details</h3>
            <p>Sales ID: {selectedSale.id}</p>
            <p>Date: {new Date(selectedSale.date).toLocaleDateString()}</p>
            <p>Product Name: {selectedSale.productName}</p>
            <p>Quantity Sold: {selectedSale.quantitySold}</p>
            <p>Remaining Quantity: {selectedSale.remainingQuantity}</p>
            <p>Customer Name: {selectedSale.customerName}</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Dashboard;