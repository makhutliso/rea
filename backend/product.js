import fs from 'fs';

const dataFile = './data.json';

function readData() {
  try {
    const rawData = fs.readFileSync(dataFile, 'utf-8');
    const data = JSON.parse(rawData);
    if (!data.products) data.products = [];
    return data;
  } catch (err) {
    return { products: [], customers: [], sales: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8');
}

export default function handler(req, res) {
  const data = readData();

  if (req.method === 'GET') {
    // Get all products
    res.status(200).json(data.products);
  } else if (req.method === 'POST') {
    // Add new product
    const newProduct = req.body;
    if (!newProduct.name || !newProduct.description || newProduct.quantity === undefined) {
      return res.status(400).json({ message: 'Name, description, and quantity are required' });
    }
    newProduct.id = Date.now();
    newProduct.quantity = Number(newProduct.quantity);
    data.products.push(newProduct);
    writeData(data);
    res.status(201).json({ message: 'Product added', product: newProduct });
  } else if (req.method === 'PUT') {
    // Update product
    const { id } = req.query;
    const productId = parseInt(id);
    const product = data.products.find(p => p.id === productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const { quantity, description, name } = req.body;
    if (quantity !== undefined) {
      const newQuantity = Number(quantity);
      if (isNaN(newQuantity) || newQuantity < 0) {
        return res.status(400).json({ message: 'Invalid quantity' });
      }
      product.quantity = newQuantity;
    }
    if (description !== undefined) product.description = description;
    if (name !== undefined) product.name = name;

    writeData(data);
    res.status(200).json({ message: 'Product updated', product });
  } else if (req.method === 'DELETE') {
    // Delete product
    const { id } = req.query;
    const productId = parseInt(id);
    const initialLength = data.products.length;
    data.products = data.products.filter(p => p.id !== productId);
    if (data.products.length === initialLength) {
      return res.status(404).json({ message: 'Product not found' });
    }
    writeData(data);
    res.status(200).json({ message: 'Product deleted' });
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}