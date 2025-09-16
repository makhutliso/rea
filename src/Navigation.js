import React from 'react';

const Navigation = ({ currentPage, setCurrentPage }) => {
  const navItems = [
    { page: 'dashboard', label: 'Dashboard' },
    { page: 'products', label: 'Products' },
    { page: 'sales', label: 'Sales' },
    { page: 'alerts', label: 'Alerts' },
    { page: 'customers', label: 'Customers' },
    { page: 'reports', label: 'Reports' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: '#b75d8cff',
        padding: '10px 20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 999,
      }}
    >
      {navItems.map(({ page, label }) => (
        <button
          key={page}
          onClick={() => setCurrentPage(page)}
          style={{
            margin: '0 10px',
            padding: '10px 20px',
            backgroundColor: currentPage === page ? '#00bfffff' : 'white',
            color: currentPage === page ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            transition: 'background-color 0.2s',
          }}
          className={currentPage === page ? 'active' : ''}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default Navigation;