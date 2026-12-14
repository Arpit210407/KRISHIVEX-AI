import { useState } from "react";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import "./coupons.css";

function Coupons() {

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("All");

  const coupons = [

    {
      id:1,
      code:"WELCOME10",
      discount:"10%",
      type:"Percentage",
      minimum:500,
      usage:124,
      limit:500,
      status:"Active",
      expiry:"31 Dec 2026"
    },

    {
      id:2,
      code:"FARM200",
      discount:"₹200",
      type:"Flat",
      minimum:1500,
      usage:58,
      limit:300,
      status:"Active",
      expiry:"15 Aug 2026"
    },

    {
      id:3,
      code:"MONSOON25",
      discount:"25%",
      type:"Percentage",
      minimum:1000,
      usage:210,
      limit:250,
      status:"Expired",
      expiry:"10 Jul 2026"
    }

  ];

  const filteredCoupons = coupons.filter((coupon)=>{

    const matchesSearch =
      coupon.code.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      status==="All" || coupon.status===status;

    return matchesSearch && matchesStatus;

  });

  return (

<div className="seller-layout">

<Sidebar/>

<div className="seller-main">

<Navbar/>

<div className="coupons-page">

<div className="coupons-header">

<div>

<h1>

Coupons & Discounts

</h1>

<p>

Create and manage promotional offers.

</p>

</div>

<button className="new-coupon-btn">

+ Create Coupon

</button>

</div>

<div className="coupon-toolbar">

<input

type="text"

placeholder="Search coupon..."

value={search}

onChange={(e)=>setSearch(e.target.value)}

 />

<select

value={status}

onChange={(e)=>setStatus(e.target.value)}

>

<option>All</option>

<option>Active</option>

<option>Expired</option>

</select>

</div>

<div className="coupon-summary">

<div className="coupon-card">

<span>

Total Coupons

</span>

<h2>

18

</h2>

</div>

<div className="coupon-card">

<span>

Active Coupons

</span>

<h2>

11

</h2>

</div>

<div className="coupon-card">

<span>

Total Usage

</span>

<h2>

2,480

</h2>

</div>

<div className="coupon-card">

<span>

Revenue Generated

</span>

<h2>

₹5,82,000

</h2>

</div>
          </div>

          {/* Coupons Table */}

          <div className="coupon-table-card">

            <div className="table-header">

              <h2>

                Coupon List

              </h2>

            </div>

            <div className="coupon-table-wrapper">

              <table className="coupon-table">

                <thead>

                  <tr>

                    <th>Code</th>

                    <th>Discount</th>

                    <th>Type</th>

                    <th>Minimum Order</th>

                    <th>Usage</th>

                    <th>Limit</th>

                    <th>Status</th>

                    <th>Expiry</th>

                    <th>Actions</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredCoupons.map((coupon)=>(

                    <tr key={coupon.id}>

                      <td>

                        <strong>{coupon.code}</strong>

                      </td>

                      <td>

                        {coupon.discount}

                      </td>

                      <td>

                        {coupon.type}

                      </td>

                      <td>

                        ₹{coupon.minimum}

                      </td>

                      <td>

                        {coupon.usage}

                      </td>

                      <td>

                        {coupon.limit}

                      </td>

                      <td>

                        <span
                          className={
                            coupon.status==="Active"
                            ? "status active"
                            : "status expired"
                          }
                        >

                          {coupon.status}

                        </span>

                      </td>

                      <td>

                        {coupon.expiry}

                      </td>

                      <td>

                        <div className="coupon-actions">

                          <button className="view-btn">

                            View

                          </button>

                          <button className="edit-btn">

                            Edit

                          </button>

                          <button className="delete-btn">

                            Delete

                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          {/* Coupon Statistics */}

          <div className="coupon-grid">

            <div className="coupon-stat-card">

              <h2>

                Most Used Coupons

              </h2>

              <ul>

                <li>

                  WELCOME10

                  <strong>

                    124 Uses

                  </strong>

                </li>

                <li>

                  FARM200

                  <strong>

                    58 Uses

                  </strong>

                </li>

                <li>

                  MONSOON25

                  <strong>

                    210 Uses

                  </strong>

                </li>

                <li>

                  HARVEST15

                  <strong>

                    145 Uses

                  </strong>

                </li>

              </ul>

            </div>

            <div className="coupon-stat-card">

              <h2>

                Discount Performance

              </h2>

              <div className="progress-item">

                <span>

                  Percentage Coupons

                </span>

                <div className="progress-bar">

                  <div
                    className="progress-fill"
                    style={{width:"76%"}}
                  />

                </div>

              </div>

              <div className="progress-item">

                <span>

                  Flat Coupons

                </span>

                <div className="progress-bar">

                  <div
                    className="progress-fill green"
                    style={{width:"48%"}}
                  />

                </div>

              </div>

              <div className="progress-item">

                <span>

                  Seasonal Offers

                </span>

                <div className="progress-bar">

                  <div
                    className="progress-fill orange"
                    style={{width:"63%"}}
                  />

                </div>

              </div>

            </div>

          </div>

          {/* Pagination */}

          <div className="coupon-pagination">

            <button>

              ← Previous

            </button>

            <span>

              Page 1 of 1

            </span>

            <button>

              Next →

            </button>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Coupons;
