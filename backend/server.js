const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

const dataFile = './data.json';

// Initialize data.json if it doesn't exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify({ products: [], customers: [], sales: [] }, null, 2));
}

// Helper functions
function readData() {
  try {
    const rawData = fs.readFileSync(dataFile, 'utf-8');
    const data = JSON.parse(rawData);
    if (!data.products) data.products = [];
    if (!data.customers) data.customers = [];
    if (!data.sales) data.sales = [];
    return data;
  } catch (err) {
    console.error('Error reading data:', err);
    return { products: [], customers: [], sales: [] };
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing data:', err);
  }
}

// ==================== Products Endpoints ====================

// Get all products
app.get('/products', (req, res) => {
  const data = readData();
  res.json(data.products);
});

// Add new product
app.post('/products', (req, res) => {
  const data = readData();
  const newProduct = req.body;

  if (!newProduct.name ||!newProduct.description || newProduct.quantity === undefined) {
    return res.status(400).json({ message: 'Name, description, and quantity are required' });
  }

  newProduct.id = Date.now(); // Unique ID
  newProduct.quantity = Number(newProduct.quantity);
  data.products.push(newProduct);
  writeData(data);
  res.json({ message: 'Product added', product: newProduct });
});

// Update product (partial update for stock and/or description)
app.put('/products/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  const product = data.products.find((p) => p.id === id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const { quantity, description, name } = req.body;

  if (quantity!== undefined) {
    const newQuantity = Number(quantity);
    if (isNaN(newQuantity) || newQuantity < 0) {
      return res.status(400).json({ message: 'Invalid quantity' });
    }
    product.quantity = newQuantity;
  }

  if (description!== undefined) {
    product.description = description;
  }

  if (name!== undefined) {
    product.name = name;
  }

  writeData(data);
  res.json({ message: 'Product updated', product });
});

// Delete product
app.delete('/products/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  const initialLength = data.products.length;
  data.products = data.products.filter((p) => p.id!== id);
  if (data.products.length === initialLength) {
    return res.status(404).json({ message: 'Product not found' });
  }
  writeData(data);
  res.json({ message: 'Product deleted' });
});

// ==================== Customers Endpoints ====================

// Get all customers
app.get('/customers', (req, res) => {
  const data = readData();
  res.json(data.customers);
});

// Add new customer
app.post('/customers', (req, res) => {
  const data = readData();
  const newCustomer = req.body;

  if (!newCustomer.name ||!newCustomer.email) {
    return res.status(400).json({ message: 'Name and email are required' });
  }

  newCustomer.id = Date.now();
  if (!data.customers) data.customers = [];
  data.customers.push(newCustomer);
  writeData(data);
  res.json({ message: 'Customer added', customer: newCustomer });
});

// Update customer
app.put('/customers/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  const customer = data.customers.find((c) => c.id === id);
  if (!customer) {
    return res.status(404).json({ message: 'Customer not found' });
  }

  // Merge existing customer with the updates
  Object.assign(customer, req.body);

  writeData(data);
  res.json({ message: 'Customer updated', customer });
});

// Delete customer
app.delete('/customers/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  const initialLength = data.customers.length;
  data.customers = data.customers.filter((c) => c.id!== id);
  if (data.customers.length === initialLength) {
    return res.status(404).json({ message: 'Customer not found' });
  }
  writeData(data);
  res.json({ message: 'Customer deleted' });
});

// ==================== Sales Endpoints ====================

// Get all sales
app.get('/sales', (req, res) => {
  const data = readData();
  res.json(data.sales);
});

// Add new sale
app.post('/sales', (req, res) => {
  const data = readData();
  const newSale = req.body;

  if (!newSale.date ||!newSale.quantity) {
    return res.status(400).json({ message: 'Date and quantity are required' });
  }

  newSale.id = Date.now();
  if (!data.sales) data.sales = [];
  data.sales.push(newSale);
  writeData(data);
  res.json({ message: 'Sale added', sale: newSale });
});

// Update sale
app.put('/sales/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  const sale = data.sales.find((s) => s.id === id);
  if (!sale) {
    return res.status(404).json({ message: 'Sale not found' });
  }

  // Merge existing sale with the updates
  Object.assign(sale, req.body);

  writeData(data);
  res.json({ message: 'Sale updated', sale });
});

// Delete sale
app.delete('/sales/:id', (req, res) => {
  const data = readData();
  const id = parseInt(req.params.id);
  const initialLength = data.sales.length;
  data.sales = data.sales.filter((s) => s.id!== id);
  if (data.sales.length === initialLength) {
    return res.status(404).json({ message: 'Sale not found' });
  }
  writeData(data);
  res.json({ message: 'Sale deleted' });
});

// ==================== Server Startup ====================
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});