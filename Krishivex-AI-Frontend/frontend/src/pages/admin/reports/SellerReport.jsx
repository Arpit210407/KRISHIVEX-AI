import React, { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import {
  Store,
  Search,
  RefreshCcw,
  Eye,
  BadgeCheck,
} from "lucide-react";

function SellerReport() {

  const [loading, setLoading] = useState(true);

  const [sellers, setSellers] = useState([]);

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const pageSize = 10;

  useEffect(() => {

    loadSellers();

  }, []);

  const loadSellers = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(
        "/admin/reports/sellers"
      );

      setSellers(
        data.sellers ||
        data.data ||
        []
      );

    }

    catch (err) {

      console.error(err);

    }

    finally {

      setLoading(false);

    }

  };

  const filteredSellers = useMemo(() => {

    const keyword =
      search.toLowerCase();

    return sellers.filter((seller) =>

      seller.name
        ?.toLowerCase()
        .includes(keyword)

      ||

      seller.email
        ?.toLowerCase()
        .includes(keyword)

      ||

      seller.businessName
        ?.toLowerCase()
        .includes(keyword)

    );

  }, [

    sellers,

    search

  ]);

  const totalPages = Math.max(

    1,

    Math.ceil(

      filteredSellers.length /

      pageSize

    )

  );

  const currentSellers =
    filteredSellers.slice(

      (page - 1) *

      pageSize,

      page *

      pageSize

    );

  if (loading) {

    return (

      <div className="loading">

        Loading Sellers...

      </div>

    );

  }

  return (

    <div className="seller-report">

      <div className="report-header">

        <div>

          <h2>

            Seller Report

          </h2>

          <p>

            Total Sellers : {sellers.length}

          </p>

        </div>

        <button

          className="refresh-btn"

          onClick={loadSellers}

        >

          <RefreshCcw size={18} />

          Refresh

        </button>

      </div>

      <div className="search-box">

        <Search size={18} />

        <input

          type="text"

          placeholder="Search seller..."

          value={search}

          onChange={(e)=>

            setSearch(

              e.target.value

            )

          }

        />

      </div>

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>

              <th>Name</th>

              <th>Business</th>

              <th>Email</th>

              <th>Products</th>

              <th>Orders</th>

              <th>Verified</th>

              <th>Status</th>

              <th>Action</th>

            </tr>

          </thead>

          <tbody>

            {

              currentSellers.length === 0

              ?

              (

                <tr>

                  <td

                    colSpan="8"

                  >

                    No Sellers Found

                  </td>

                </tr>

              )

              :

              currentSellers.map(

                (seller)=>(

                  <tr

                    key={seller._id}

                  >

                    <td>

                      {seller.name}

                    </td>

                    <td>

                      {

                        seller.businessName ||

                        "-"

                      }

                    </td>

                    <td>

                      {seller.email}

                    </td>

                    <td>

                      {

                        seller.totalProducts ||

                        0

                      }

                    </td>

                    <td>

                      {

                        seller.totalOrders ||

                        0

                      }

                    </td>

                    <td>

                      {

                        seller.isVerified

                        ?

                        <BadgeCheck

                          color="green"

                          size={18}

                        />

                        :

                        "No"

                      }

                    </td>

                    <td>

                      <span

                        className={`status ${

                          seller.isActive

                          ?

                          "success"

                          :

                          "danger"

                        }`}

                      >

                        {

                          seller.isActive

                          ?

                          "Active"

                          :

                          "Inactive"

                        }

                      </span>

                    </td>

                    <td>

                      <button

                        className="icon-btn"

                      >

                        <Eye

                          size={18}

                        />

                      </button>

                    </td>

                  </tr>

                )

              )

            }

          </tbody>

        </table>

      </div>

      <div className="pagination">

        <button

          disabled={page===1}

          onClick={()=>

            setPage(

              page-1

            )

          }

        >

          Previous

        </button>

        <span>

          Page {page} of {totalPages}

        </span>

        <button

          disabled={

            page===

            totalPages

          }

          onClick={()=>

            setPage(

              page+1

            )

          }

        >

          Next

        </button>

      </div>

    </div>

  );

}

export default SellerReport;