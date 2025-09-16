import React, { useState, useEffect } from 'eact';

const Product = () => {
  const [products, setProducts] = useState([]);
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState(0);
  const [initialQuantity, setInitialQuantity] = useState(0);
  const [currentQuantity, setCurrentQuantity] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  // API endpoint to fetch products
  const apiUrl = 'http://localhost:3000/api/products';

  // Fetch all products from the API
  useEffect(() => {
    fetch(apiUrl)
     .then((res) => res.json())
     .then((data) => setProducts(data))
     .catch((err) => console.error(err));
  }, []);

  // Handle add product form submission
  const handleAddProduct = (e) => {
    e.preventDefault();
    const newProduct = {
      id: Math.random(),
      name,
      description,
      category,
      price,
      initialQuantity,
      currentQuantity: initialQuantity,
    };
    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    })
     .then((res) => res.json())
     .then((data) => {
        setProducts([...products, data]);
        setName('');
        setDescription('');
        setCategory('');
        setPrice(0);
        setInitialQuantity(0);
      })
     .catch((err) => console.error(err));
  };

  // Handle edit product form submission
  const handleEditProduct = (e) => {
    e.preventDefault();
    const updatedProduct = {
      id,
      name,
      description,
      category,
      price,
      currentQuantity,
    };
    fetch(`${apiUrl}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedProduct),
    })
     .then((res) => res.json())
     .then((data) => {
        const updatedProducts = products.map((product) => (product.id === id? data : product));
        setProducts(updatedProducts);
        setIsEditing(false);
        setId('');
        setName('');
        setDescription('');
        setCategory('');
        setPrice(0);
        setCurrentQuantity(0);
      })
     .catch((err) => console.error(err));
  };

  // Handle delete product button click
  const handleDeleteProduct = (id) => {
    fetch(`${apiUrl}/${id}`, {
      method: 'DELETE',
    })
     .then((res) => res.json())
     .then((data) => {
        const updatedProducts = products.filter((product) => product.id!== id);
        setProducts(updatedProducts);
      })
     .catch((err) => console.error(err));
  };

  // Handle edit product button click
  const handleEditClick = (product) => {
    setIsEditing(true);
    setId(product.id);
    setName(product.name);
    setDescription(product.description);
    setCategory(product.category);
    setPrice(product.price);
    setCurrentQuantity(product.currentQuantity);
  };

  return (
    <div>
      <h1>Product Management</h1>
      {isEditing? (
        <form onSubmit={handleEditProduct}>
          <label>
            Name:
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Description:
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label>
            Category:
            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} />
          </label>
          <label>
            Price:
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label>
            Current Quantity:
            <input type="number" value={currentQuantity} onChange={(e) => setCurrentQuantity(e.target.value)} />
          </label>
          <button type="submit">Update Product</button>
        </form>
      ) : (
        <form onSubmit={handleAddProduct}>
          <label>
            Name:
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Description:
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label>
            Category:
            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} />
          </label>
          <label>
            Price:
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label>
            Initial Quantity:
            <input type="number" value={initialQuantity} onChange={(e) => setInitialQuantity(e.target.value)} />
          </label>
          <button type="submit">Add Product</button>
        </form>
      )}
      <h2>Product List</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Category</th>
            <th>Price</th>
            <th>Current Quantity</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.description}</td>
              <td>{product.category}</td>
              <td>{product.price}</td>
              <td>{product.currentQuantity}</td>
              <td>
                <button onClick={() => handleEditClick(product)}>Edit</button>
                <button onClick={() => handleDeleteProduct(product.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Product;