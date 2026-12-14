import { useMemo, useState } from "react";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import "../../Styles/seller/customer.css";

function Customers() {

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const CUSTOMERS_PER_PAGE = 8;

  const customers = [

    {
      id: "CUS001",
      name: "Rahul Sharma",
      phone: "+91 9876543210",
      email: "rahul@gmail.com",
      city: "Lucknow",
      orders: 18,
      spent: 48200,
      status: "Active",
      joined: "Jan 2026"
    },

    {
      id: "CUS002",
      name: "Amit Kumar",
      phone: "+91 9876540000",
      email: "amit@gmail.com",
      city: "Kanpur",
      orders: 9,
      spent: 21400,
      status: "Active",
      joined: "Feb 2026"
    },

    {
      id: "CUS003",
      name: "Ravi Singh",
      phone: "+91 9876500000",
      email: "ravi@gmail.com",
      city: "Agra",
      orders: 4,
      spent: 9600,
      status: "Blocked",
      joined: "Mar 2026"
    },

    {
      id: "CUS004",
      name: "Deepak Verma",
      phone: "+91 9876511111",
      email: "deepak@gmail.com",
      city: "Prayagraj",
      orders: 14,
      spent: 36500,
      status: "Active",
      joined: "Apr 2026"
    },

    {
      id: "CUS005",
      name: "Ankit Gupta",
      phone: "+91 9876522222",
      email: "ankit@gmail.com",
      city: "Noida",
      orders: 6,
      spent: 18800,
      status: "Inactive",
      joined: "May 2026"
    },

    {
      id: "CUS006",
      name: "Pawan Singh",
      phone: "+91 9876533333",
      email: "pawan@gmail.com",
      city: "Varanasi",
      orders: 22,
      spent: 70100,
      status: "Active",
      joined: "Jun 2026"
    },

    {
      id: "CUS007",
      name: "Mohit Kumar",
      phone: "+91 9876544444",
      email: "mohit@gmail.com",
      city: "Bareilly",
      orders: 2,
      spent: 4100,
      status: "Inactive",
      joined: "Jul 2026"
    },

    {
      id: "CUS008",
      name: "Suresh Yadav",
      phone: "+91 9876555555",
      email: "suresh@gmail.com",
      city: "Ayodhya",
      orders: 11,
      spent: 25800,
      status: "Active",
      joined: "Jul 2026"
    }

  ];

  const filteredCustomers = useMemo(() => {

    return customers.filter((customer) => {

      const searchMatch =

        customer.name.toLowerCase().includes(search.toLowerCase()) ||

        customer.email.toLowerCase().includes(search.toLowerCase()) ||

        customer.phone.includes(search);

      const statusMatch =

        statusFilter === "All" ||

        customer.status === statusFilter;

      return searchMatch && statusMatch;

    });

  }, [search, statusFilter]);

  const totalPages = Math.ceil(
    filteredCustomers.length / CUSTOMERS_PER_PAGE
  );

  const currentCustomers = filteredCustomers.slice(

    (currentPage - 1) * CUSTOMERS_PER_PAGE,

    currentPage * CUSTOMERS_PER_PAGE

  );

  return (

    <div className="seller-layout">

      <Sidebar />

      <div className="seller-main">

        <Navbar />

        <div className="customers-page">

          <div className="customers-header">

            <div>

              <h1>Customers</h1>

              <p>

                Manage all registered customers.

              </p>

            </div>

          </div>

          <div className="customers-toolbar">

            <input

              type="text"

              placeholder="Search customer..."

              value={search}

              onChange={(e)=>setSearch(e.target.value)}

            />

            <select

              value={statusFilter}

              onChange={(e)=>setStatusFilter(e.target.value)}

            >

              <option>All</option>

              <option>Active</option>

              <option>Inactive</option>

              <option>Blocked</option>

            </select>

          </div>

          <div className="customers-table-container">

  <table className="customers-table">

    <thead>

      <tr>

        <th>Customer</th>

        <th>Contact</th>

        <th>City</th>

        <th>Orders</th>

        <th>Total Spent</th>

        <th>Status</th>

        <th>Joined</th>

        <th>Actions</th>

      </tr>

    </thead>

    <tbody>

      {currentCustomers.map((customer) => (

        <tr key={customer.id}>

          <td>

            <div className="customer-info">

              <div className="customer-avatar">

                {customer.name.charAt(0)}

              </div>

              <div>

                <h4>{customer.name}</h4>

                <small>{customer.id}</small>

              </div>

            </div>

          </td>

          <td>

            <div>

              <strong>{customer.phone}</strong>

              <br />

              <small>{customer.email}</small>

            </div>

          </td>

          <td>

            {customer.city}

          </td>

          <td>

            <strong>{customer.orders}</strong>

          </td>

          <td>

            ₹{customer.spent.toLocaleString()}

          </td>

          <td>

            <span
              className={`customer-status ${customer.status.toLowerCase()}`}
            >

              {customer.status}

            </span>

          </td>

          <td>

            {customer.joined}

          </td>

          <td>

            <div className="customer-actions">

              <button
                className="view-btn"
                onClick={() => setSelectedCustomer(customer)}
              >
                View
              </button>

              <button
                className={
                  customer.status === "Blocked"
                    ? "unblock-btn"
                    : "block-btn"
                }
              >
                {customer.status === "Blocked"
                  ? "Unblock"
                  : "Block"}
              </button>

            </div>

          </td>

        </tr>

      ))}

    </tbody>

  </table>

</div>

<div className="pagination">

  <button
    disabled={currentPage === 1}
    onClick={() => setCurrentPage(currentPage - 1)}
  >
    ← Previous
  </button>

  <span>

    Page {currentPage} of {totalPages}

  </span>

  <button
    disabled={currentPage === totalPages}
    onClick={() => setCurrentPage(currentPage + 1)}
  >
    Next →
  </button>

</div>

{selectedCustomer && (

<div className="modal-overlay">

  <div className="customer-modal">

    <div className="modal-header">

      <div className="modal-title">

        <div className="customer-avatar large">

          {selectedCustomer.name.charAt(0)}

        </div>

        <div>

          <h2>{selectedCustomer.name}</h2>

          <p>{selectedCustomer.id}</p>

        </div>

      </div>

      <button

        className="close-btn"

        onClick={() => setSelectedCustomer(null)}

      >

        ✕

      </button>

    </div>

    <div className="customer-modal-body">

      <div className="profile-card">

        <h3>Contact Information</h3>

        <p><strong>Phone:</strong> {selectedCustomer.phone}</p>

        <p><strong>Email:</strong> {selectedCustomer.email}</p>

        <p><strong>City:</strong> {selectedCustomer.city}</p>

        <p><strong>Joined:</strong> {selectedCustomer.joined}</p>

      </div>

      <div className="profile-card">

        <h3>Purchase Summary</h3>

        <p><strong>Total Orders:</strong> {selectedCustomer.orders}</p>

        <p><strong>Total Spending:</strong> ₹{selectedCustomer.spent.toLocaleString()}</p>

        <p><strong>Status:</strong> {selectedCustomer.status}</p>

        <p><strong>Average Order:</strong> ₹{Math.round(selectedCustomer.spent / selectedCustomer.orders).toLocaleString()}</p>

      </div>

      <div className="profile-card">

        <h3>Shipping Address</h3>

        <p>

          House No. 124,

          Green Colony,

          {selectedCustomer.city},

          Uttar Pradesh,

          India

        </p>

      </div>

      <div className="profile-card">

        <h3>Recent Orders</h3>

        <ul className="recent-orders">

          <li>Premium Wheat Seeds - ₹6,250</li>

          <li>DAP Fertilizer - ₹3,200</li>

          <li>Organic Fertilizer - ₹4,100</li>

          <li>Sprayer Pump - ₹5,400</li>

        </ul>

      </div>

      <div className="profile-card">

        <h3>Customer Rating</h3>

        <div className="rating-stars">

          ⭐⭐⭐⭐⭐

        </div>

        <p>5.0 / 5.0</p>

      </div>

      <div className="profile-card">

        <h3>Admin Notes</h3>

        <textarea

          rows="5"

          placeholder="Write notes about this customer..."

        />

      </div>

    </div>

    <div className="customer-modal-footer">

      <button className="message-btn">

        Send Message

      </button>

      <button className="call-btn">

        Call Customer

      </button>

      <button className="save-btn">

        Save Notes

      </button>

      <button

        className="close-modal"

        onClick={() => setSelectedCustomer(null)}

      >

        Close

      </button>

    </div>

  </div>

</div>

)}

        </div>

      </div>

    </div>

  );

}

export default Customers;