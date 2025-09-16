import React, { useState, useEffect } from 'react';

const Customer = () => {
  const [customers, setCustomers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [editingCustomer, setEditingCustomer] = useState(null); // for editing
  const API_URL = 'http://localhost:3001/customers'; // update as needed

  // Fetch customers on component mount
  useEffect(() => {
    fetch(API_URL)
      .then((response) => response.json())
      .then((data) => setCustomers(data))
      .catch((err) => console.error('Error fetching customers:', err));
  }, []);

  // Handle adding a new customer
  const handleAddCustomer = (event) => {
    event.preventDefault();
    const customer = { name, email };
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    })
      .then((response) => response.json())
      .then((newCustomer) => {
        setCustomers([...customers, newCustomer]);
        // Clear form
        setName('');
        setEmail('');
      })
      .catch((err) => console.error('Error adding customer:', err));
  };

  // Handle deleting a customer
  const handleDeleteCustomer = (id) => {
    fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    })
      .then(() => {
        setCustomers(customers.filter((c) => c.id !== id));
      })
      .catch((err) => console.error('Error deleting customer:', err));
  };

  // Handle editing a customer
  const handleEditClick = (customer) => {
    setEditingCustomer(customer);
    setName(customer.name);
    setEmail(customer.email);
  };

  // Handle updating a customer
  const handleUpdateCustomer = (event) => {
    event.preventDefault();
    if (!editingCustomer) return;
    const updatedCustomer = {
      id: editingCustomer.id,
      name,
      email,
    };
    fetch(`${API_URL}/${editingCustomer.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedCustomer),
    })
      .then((response) => response.json())
      .then((data) => {
        setCustomers(
          customers.map((c) => (c.id === data.id ? data : c))
        );
        setEditingCustomer(null);
        setName('');
        setEmail('');
      })
      .catch((err) => console.error('Error updating customer:', err));
  };

  return (
    <div>
      <h1>Customer Management</h1>
      
      {/* Customer Form */}
      <form onSubmit={editingCustomer ? handleUpdateCustomer : handleAddCustomer}>
        <div>
          <label>
            Name:
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        </div>
        <div>
          <label>
            Email:
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
        </div>
        <button type="submit">{editingCustomer ? 'Update Customer' : 'Add Customer'}</button>
        {editingCustomer && (
          <button
            type="button"
            onClick={() => {
              setEditingCustomer(null);
              setName('');
              setEmail('');
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {/* Customer List */}
      <table border="1" cellPadding="5" style={{ marginTop: '20px' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.email}</td>
              <td>
                <button onClick={() => handleEditClick(c)}>Edit</button>
                <button onClick={() => handleDeleteCustomer(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Customer;