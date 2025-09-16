import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import 'chart.js/auto';

const Reports = () => {
  const [productData, setProductData] = useState({ labels: [], datasets: [] });
  const [customerData, setCustomerData] = useState({ labels: [], datasets: [] });
  const [salesData, setSalesData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(true);

  // Declare total counts to display
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Products
        const productRes = await fetch('http://localhost:3001/products');
        const products = await productRes.json();

        // Update total products count
        setTotalProducts(products.length);

        const productLabels = products.map((product) => product.name);
        const productValues = products.map((product) => product.quantity);

        setProductData({
          labels: productLabels,
          datasets: [
            {
              label: 'Products',
              data: productValues,
              backgroundColor: [
                'rgba(255, 99, 132, 0.2)',
                'rgba(54, 162, 235, 0.2)',
                'rgba(255, 206, 86, 0.2)',
                'rgba(75, 192, 192, 0.2)',
                'rgba(153, 102, 255, 0.2)',
                'rgba(255, 159, 64, 0.2)',
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
                'rgba(255, 159, 64, 1)',
              ],
              borderWidth: 1,
            },
          ],
        });

        // Fetch Customers
        const customerRes = await fetch('http://localhost:3001/customers');
        const customers = await customerRes.json();

        // Update total customers count
        setTotalCustomers(customers.length);

        const customerLabels = customers.map((customer) => customer.name);
        const customerValues = customers.map(() => 1); // static value for pie chart

        setCustomerData({
          labels: customerLabels,
          datasets: [
            {
              label: 'Customers',
              data: customerValues,
              backgroundColor: [
                'rgba(255, 99, 132, 0.2)',
                'rgba(54, 162, 235, 0.2)',
                'rgba(255, 206, 86, 0.2)',
                'rgba(75, 192, 192, 0.2)',
                'rgba(153, 102, 255, 0.2)',
                'rgba(255, 159, 64, 0.2)',
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
                'rgba(255, 159, 64, 1)',
              ],
              borderWidth: 1,
            },
          ],
        });

        // Fetch Sales
        const salesRes = await fetch('http://localhost:3001/sales');
        const sales = await salesRes.json();

        if (sales.length > 0) {
          const salesLabels = sales.map((sale) => new Date(sale.date).toLocaleDateString());
          const salesValues = sales.map((sale) => sale.quantity);
          setSalesData({
            labels: salesLabels,
            datasets: [
              {
                label: 'Sales',
                data: salesValues,
                backgroundColor: [
                  'rgba(255, 99, 132, 0.2)',
                  'rgba(54, 162, 235, 0.2)',
                  'rgba(255, 206, 86, 0.2)',
                  'rgba(75, 192, 192, 0.2)',
                  'rgba(153, 102, 255, 0.2)',
                  'rgba(255, 159, 64, 0.2)',
                ],
                borderColor: [
                  'rgba(255, 99, 132, 1)',
                  'rgba(54, 162, 235, 1)',
                  'rgba(255, 206, 86, 1)',
                  'rgba(75, 192, 192, 1)',
                  'rgba(153, 102, 255, 1)',
                  'rgba(255, 159, 64, 1)',
                ],
                borderWidth: 1,
              },
            ],
          });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <p>Loading reports...</p>;
  }

  return (
    <div>
      <h1>Reports</h1>
      
      {/* Display total counts */}
      <p>Total Products: {totalProducts}</p>
      <p>Total Customers: {totalCustomers}</p>

      <h2>Product Report</h2>
      {productData.labels.length > 0 ? (
        <Bar data={productData} height={150} />
      ) : (
        <p>No product data available.</p>
      )}

      {/* Removed Pie and Line charts entirely */}
    </div>
  );
};

export default Reports;