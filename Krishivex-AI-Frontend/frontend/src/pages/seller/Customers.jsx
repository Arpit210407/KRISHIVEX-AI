import { useEffect, useState } from "react";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/Customers.css";

function Customers() {

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {

    try {

      const { data } = await api.get(
        "/seller/customers"
      );

      setCustomers(data.customers || []);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="seller-layout">

      <Sidebar />

      <div className="seller-main">

        <Navbar />

        <div className="customers-page">

          <div className="customers-header">

            <h1>Customers</h1>

            <p>
              Customers who purchased your products
            </p>

          </div>

          {loading ? (

            <div className="loading">
              Loading Customers...
            </div>

          ) : customers.length === 0 ? (

            <div className="empty">

              <h2>No Customers Yet</h2>

              <p>
                Customers will appear after they purchase your products.
              </p>

            </div>

          ) : (

            <table className="customers-table">

              <thead>

                <tr>

                  <th>Name</th>

                  <th>Email</th>

                  <th>Phone</th>

                  <th>Total Orders</th>

                  <th>Total Spent</th>

                </tr>

              </thead>

              <tbody>

                {customers.map((customer) => (

                  <tr key={customer._id}>

                    <td>{customer.name}</td>

                    <td>{customer.email}</td>

                    <td>{customer.mobile}</td>

                    <td>{customer.totalOrders}</td>

                    <td>
                      ₹{customer.totalSpent}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

      </div>

    </div>

  );

}

export default Customers;