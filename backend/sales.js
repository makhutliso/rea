import fs from 'fs';

const dataFile = './data.json';

function readData() {
  try {
    const rawData = fs.readFileSync(dataFile, 'utf-8');
    const data = JSON.parse(rawData);
    if (!data.sales) data.sales = [];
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
    res.status(200).json(data.sales);
  } else if (req.method === 'POST') {
    const newSale = req.body;
    if (!newSale.date || newSale.quantity === undefined) {
      return res.status(400).json({ message: 'Date and quantity are required' });
    }
    newSale.id = Date.now();
    data.sales.push(newSale);
    writeData(data);
    res.status(201).json({ message: 'Sale added', sale: newSale });
  } else if (req.method === 'PUT') {
    const { id } = req.query;
    const saleId = parseInt(id);
    const sale = data.sales.find(s => s.id === saleId);
    if (!sale) return res.status(404).json({ message: 'Sale not found' });

    Object.assign(sale, req.body);
    writeData(data);
    res.status(200).json({ message: 'Sale updated', sale });
  } else if (req.method === 'DELETE') {
    const { id } = req.query;
    const saleId = parseInt(id);
    const initialLength = data.sales.length;
    data.sales = data.sales.filter(s => s.id !== saleId);
    if (data.sales.length === initialLength) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    writeData(data);
    res.status(200).json({ message: 'Sale deleted' });
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}