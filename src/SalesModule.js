import React, { useState, useEffect } from 'react';

const SalesModule = () => {
  const [sales, setSales] = useState([]); // Record of sales history
  const [productId, setProductId] = useState(''); // ID of selected product
  const [productName, setProductName] = useState(''); // Name of selected product
  const [productQuantity, setProductQuantity] = useState(0); // Quantity of selected product
  const [quantity, setQuantity] = useState(''); // For sales
  const [stockChange, setStockChange] = useState(''); // Amount to add/deduct
  const [products, setProducts] = useState([]); // List of all products
  const [isRestock, setIsRestock] = useState(false); // Toggle between sale and restock
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [customers, setCustomers] = useState([]); // List of all customers
  const [selectedCustomer, setSelectedCustomer] = useState(null); // Selected customer for sale

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('http://localhost:3001/products');
        if (!response.ok) {
          throw new Error(`Status: ${response.status}`);
        }
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
        setErrorMessage(`Error fetching products: ${error.message}`);
      }
    };

    const fetchSales = async () => {
      try {
        const response = await fetch('http://localhost:3001/sales');
        if (!response.ok) {
          throw new Error(`Status: ${response.status}`);
        }
        const data = await response.json();
        setSales(data);
      } catch (error) {
        console.error('Error fetching sales:', error);
        setErrorMessage(`Error fetching sales: ${error.message}`);
      }
    };

    const fetchCustomers = async () => {
      try {
        const response = await fetch('http://localhost:3001/customers');
        if (!response.ok) {
          throw new Error(`Status: ${response.status}`);
        }
        const data = await response.json();
        setCustomers(data);
      } catch (error) {
        console.error('Error fetching customers:', error);
        setErrorMessage(`Error fetching customers: ${error.message}`);
      }
    };

    fetchProducts();
    fetchSales();
    fetchCustomers();
  }, []);

  const handleUpdateStock = (e) => {
    e.preventDefault();

    setErrorMessage(null);
    setSuccessMessage(null);

    let changeQty;
    if (isRestock) {
      changeQty = Number(stockChange);
    } else {
      changeQty = Number(quantity);
    }

    if (isNaN(changeQty) || changeQty <= 0) {
      setErrorMessage('Please enter a valid positive number for stock change.');
      return;
    }

    if (!productId ||!productName || productQuantity === 0) {
      setErrorMessage('Please select a valid product.');
      return;
    }

    if (!selectedCustomer) {
      setErrorMessage('Please select a customer for the sale.');
      return;
    }

    let newQuantity;

    if (isRestock) {
      newQuantity = productQuantity + changeQty;
    } else {
      if (changeQty > productQuantity) {
        setErrorMessage('Cannot sell more than current stock.');
        return;
      }
      newQuantity = productQuantity - changeQty;
    }

    const updateProduct = async () => {
      try {
        const response = await fetch(`http://localhost:3001/products/${productId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity: newQuantity }),
        });

        if (!response.ok) {
          throw new Error(`Status: ${response.status}`);
        }

        const updatedProducts = await fetch('http://localhost:3001/products').then((res) => res.json());
        setProducts(updatedProducts);

        if (isRestock) {
          setSuccessMessage(`Restock successful: ${changeQty} units added to ${productName}`);
        } else {
          const newSale = {
            id: Date.now(),
            productId: productId,
            productName: productName,
            quantity: changeQty,
            customerId: selectedCustomer.id,
            customerName: selectedCustomer.name,
            date: new Date().toLocaleDateString('en-GB', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
            }),
          };

          try {
            const response = await fetch('http://localhost:3001/sales', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newSale),
            });

            if (!response.ok) {
              throw new Error(`Status: ${response.status}`);
            }

            const sale = await response.json();
            setSales((prevSales) => [...prevSales, sale]);
            setSuccessMessage(`Sale recorded successfully for ${productName} - ${changeQty} units`);
          } catch (error) {
            setErrorMessage(error.message);
          }
        }
      } catch (error) {
        setErrorMessage(error.message);
      } finally {
        setProductId('');
        setProductName('');
        setProductQuantity(0);
        setStockChange('');
        setQuantity('');
        setSelectedCustomer(null);
        setTimeout(() => setSuccessMessage(null), 5000);
      }
    };

    updateProduct();
  };

  const handleClearSalesHistory = async () => {
    try {
      const response = await fetch('http://localhost:3001/sales', {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Status: ${response.status}`);
      }

      setSales([]);
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleDeleteSale = async (saleId) => {
    try {
      const response = await fetch(`http://localhost:3001/sales/${saleId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Status: ${response.status}`);
      }

      setSales((prevSales) => prevSales.filter((sale) => sale.id!== saleId));
      setSuccessMessage('Sale deleted successfully');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  const handleSelectProduct = (id, name, quantity) => {
    setProductId(id);
    setProductName(name);
    setProductQuantity(quantity);
  };

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
  };

  const totalRevenue = sales.reduce((acc, current) => {
    const product = products.find((product) => product.id === current.productId);
    return acc + (product? current.quantity * product.price : 0);
  }, 0);

  return (
    <div>
      <h2>Stock & Sales Module</h2>

      {/* Toggle Restock / Sale */}
      <div>
        <label>
          <input
            type="checkbox"
            checked={isRestock}
            onChange={(e) => setIsRestock(e.target.checked)}
          />
          Restock (Add Stock)
        </label>
      </div>

      {/* Product Table */}
      <table className="product-table">
        <thead>
          <tr>
            <th>Product ID</th>
            <th>Product Name</th>
            <th>Quantity</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.quantity}</td>
              <td>
                <button onClick={() => handleSelectProduct(product.id, product.name, product.quantity)}>Select</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Product Selection */}
      <div>
        <label>Selected Product: {productName}</label>
      </div>

      {/* Customer Table */}
      <table className="customer-table">
        <thead>
          <tr>
            <th>Customer ID</th>
            <th>Customer Name</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id}>
              <td>{customer.id}</td>
              <td>{customer.name}</td>
              <td>
                <button onClick={() => handleSelectCustomer(customer)}>Select</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Customer Selection */}
      <div>
        <label>Selected Customer: {selectedCustomer? selectedCustomer.name : ''}</label>
      </div>

      {/* Stock Change Input */}
      <form onSubmit={handleUpdateStock}>
        <label>
          {isRestock? 'Add Quantity:' : 'Quantity to Sell:'}
        </label>
        <input
          type="number"
          min="1"
          value={isRestock? stockChange : quantity}
          onChange={(e) => (isRestock? setStockChange(e.target.value) : setQuantity(e.target.value))}
        />
        <button type="submit">
          {isRestock? 'Add Stock' : 'Record Sale'}
        </button>
      </form>

      {/* Error Message */}
      {errorMessage && <div style={{ color: 'ed' }}>{errorMessage}</div>}

      {/* Success Message */}
      {successMessage && <div style={{ color: 'green' }}>{successMessage}</div>}

      {/* Sales History Display */}
      {sales.length > 0 && (
        <div>
          <h3>Sales History (Total Revenue: M{totalRevenue.toFixed(2)})</h3>
          <table className="product-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Customer Name</th>
                <th>Quantity</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td>{sale.productName}</td>
                  <td>{sale.customerName}</td>
                  <td>{sale.quantity}</td>
                  <td>{sale.date}</td>
                  <td>
                    <button onClick={() => handleDeleteSale(sale.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={handleClearSalesHistory}>Clear Sales History</button>
        </div>
      )}
    </div>
  );
};

export default SalesModule;