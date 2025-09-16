import fs from 'fs';

const dataFile = './data.json';

function readData() {
  try {
    const rawData = fs.readFileSync(dataFile, 'utf-8');
    const data = JSON.parse(rawData);
    if (!data.customers) data.customers = [];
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
    res.status(200).json(data.customers);
  } else if (req.method === 'POST') {
    const newCustomer = req.body;
    if (!newCustomer.name || !newCustomer.email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }
    newCustomer.id = Date.now();
    data.customers.push(newCustomer);
    writeData(data);
    res.status(201).json({ message: 'Customer added', customer: newCustomer });
  } else if (req.method === 'PUT') {
    const { id } = req.query;
    const customerId = parseInt(id);
    const customer = data.customers.find(c => c.id === customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    Object.assign(customer, req.body);
    writeData(data);
    res.status(200).json({ message: 'Customer updated', customer });
  } else if (req.method === 'DELETE') {
    const { id } = req.query;
    const customerId = parseInt(id);
    const initialLength = data.customers.length;
    data.customers = data.customers.filter(c => c.id !== customerId);
    if (data.customers.length === initialLength) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    writeData(data);
    res.status(200).json({ message: 'Customer deleted' });
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}