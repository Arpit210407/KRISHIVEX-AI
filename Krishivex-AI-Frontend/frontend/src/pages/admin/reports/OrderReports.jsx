import React, { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import {
  ShoppingCart,
  Search,
  RefreshCcw,
  Eye,
} from "lucide-react";

function OrderReports() {

  const [loading, setLoading] = useState(true);

  const [orders, setOrders] = useState([]);

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const pageSize = 10;

  useEffect(() => {

    loadOrders();

  }, []);

  const loadOrders = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(
        "/admin/reports/orders"
      );

      setOrders(
        data.orders ||
        data.data ||
        []
      );

    }

    catch (error) {

      console.error(error);

    }

    finally {

      setLoading(false);

    }

  };

  const filteredOrders = useMemo(() => {

    const keyword = search.toLowerCase();

    return orders.filter((order) =>

      order.orderNumber
        ?.toLowerCase()
        .includes(keyword)

      ||

      order.customer
        ?.name
        ?.toLowerCase()
        .includes(keyword)

      ||

      order.seller
        ?.name
        ?.toLowerCase()
        .includes(keyword)

    );

  }, [

    orders,

    search

  ]);

  const totalPages = Math.max(

    1,

    Math.ceil(

      filteredOrders.length /

      pageSize

    )

  );

  const currentOrders = filteredOrders.slice(

    (page - 1) * pageSize,

    page * pageSize

  );

  if (loading) {

    return (

      <div className="loading">

        Loading Orders...

      </div>

    );

  }

  return (

    <div className="order-report">

      {/* HEADER */}

      <div className="report-header">

        <div>

          <h2>

            Order Reports

          </h2>

          <p>

            Total Orders : {orders.length}

          </p>

        </div>

        <button

          className="refresh-btn"

          onClick={loadOrders}

        >

          <RefreshCcw size={18} />

          Refresh

        </button>

      </div>

      {/* SEARCH */}

      <div className="search-box">

        <Search size={18} />

        <input

          type="text"

          placeholder="Search Order..."

          value={search}

          onChange={(e) =>

            setSearch(

              e.target.value

            )

          }

        />

      </div>

      {/* TABLE */}

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>

              <th>

                Order ID

              </th>

              <th>

                Customer

              </th>

              <th>

                Seller

              </th>

              <th>

                Amount

              </th>

              <th>

                Payment

              </th>

              <th>

                Status

              </th>

              <th>

                Date

              </th>

              <th>

                Action

              </th>

            </tr>

          </thead>

          <tbody>

            {

              currentOrders.length === 0

              ?

              (

                <tr>

                  <td

                    colSpan="8"

                  >

                    No Orders Found

                  </td>

                </tr>

              )

              :

              currentOrders.map(

                (order) => (

                  <tr

                    key={order._id}

                  >

                    <td>

                      {

                        order.orderNumber ||

                        order._id.slice(-8)

                      }

                    </td>

                    <td>

                      {

                        order.customer?.name ||

                        "-"

                      }

                    </td>

                    <td>

                      {

                        order.seller?.name ||

                        "-"

                      }

                    </td>

                    <td>

                      ₹

                      {

                        order.totalAmount ||

                        0

                      }

                    </td>

                    <td>

                      <span

                        className={`payment-status ${

                          order.paymentStatus ===

                          "Paid"

                            ? "success"

                            : "warning"

                        }`}

                      >

                        {

                          order.paymentStatus ||

                          "Pending"

                        }

                      </span>

                    </td>

                    <td>

                      <span

                        className={`status ${

                          order.status

                            ?.toLowerCase()

                        }`}

                      >

                        {

                          order.status ||

                          "Pending"

                        }

                      </span>

                    </td>

                    <td>

                      {

                        new Date(

                          order.createdAt

                        ).toLocaleDateString()

                      }

                    </td>

                    <td>

                      <button

                        className="icon-btn"

                      >

                        <Eye size={18} />

                      </button>

                    </td>

                  </tr>

                )

              )

            }

          </tbody>

        </table>

      </div>

      {/* PAGINATION */}

      <div className="pagination">

        <button

          disabled={page === 1}

          onClick={() =>

            setPage(page - 1)

          }

        >

          Previous

        </button>

        <span>

          Page {page}

          {" "}of{" "}

          {totalPages}

        </span>

        <button

          disabled={

            page === totalPages

          }

          onClick={() =>

            setPage(page + 1)

          }

        >

          Next

        </button>

      </div>

    </div>

  );

}

export default OrderReports;