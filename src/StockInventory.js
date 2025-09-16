import React from 'react';

// Rest of your code...

const StockInventory = ({
  inventory,
  handleAddItem,
  handleUpdateItem,
  handleDeleteItem,
  newItem,
  handleNameChange,
  handleQuantityChange,
}) => {
  return (
    <>
      <h2>Stock Inventory</h2>
      <ul>
        {inventory.map((item) => (
          <li key={item.id}>
            {item.name} - {item.quantity}
            <button onClick={() => handleUpdateItem(item.id, { quantity: item.quantity + 1 })}>
              +
            </button>
            <button onClick={() => handleUpdateItem(item.id, { quantity: item.quantity - 1 })}>
              -
            </button>
            <button onClick={() => handleDeleteItem(item.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <input type="text" value={newItem.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="New Item Name" />
      <input
        type="number"
        value={newItem.quantity}
        onChange={(e) => handleQuantityChange(e.target.value)}
        placeholder="New Item Quantity"
      />
      <button onClick={handleAddItem}>Add Item</button>
    </>
  );
};

export default StockInventory;