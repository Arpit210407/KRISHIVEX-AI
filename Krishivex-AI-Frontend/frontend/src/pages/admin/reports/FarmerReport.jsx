import React, { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import {
  Users,
  Search,
  RefreshCcw,
  Eye,
} from "lucide-react";

function FarmerReport() {

  const [loading, setLoading] = useState(true);

  const [farmers, setFarmers] = useState([]);

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const pageSize = 10;

  useEffect(() => {

    loadFarmers();

  }, []);

  const loadFarmers = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(

        "/admin/reports/farmers"

      );

      setFarmers(

        data.farmers ||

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

  const filteredFarmers = useMemo(() => {

    const keyword =

      search.toLowerCase();

    return farmers.filter((farmer) =>

      farmer.name

        ?.toLowerCase()

        .includes(keyword)

      ||

      farmer.email

        ?.toLowerCase()

        .includes(keyword)

      ||

      farmer.phone

        ?.toLowerCase()

        .includes(keyword)

    );

  }, [

    farmers,

    search

  ]);

  const totalPages = Math.max(

    1,

    Math.ceil(

      filteredFarmers.length /

      pageSize

    )

  );

  const paginatedFarmers =

    filteredFarmers.slice(

      (page - 1) *

      pageSize,

      page *

      pageSize

    );

  if (loading) {

    return (

      <div className="loading">

        Loading Farmers...

      </div>

    );

  }

  return (

    <div className="farmer-report">

      {/* HEADER */}

      <div className="report-header">

        <div>

          <h2>

            Farmer Report

          </h2>

          <p>

            Total Farmers :

            {" "}

            {farmers.length}

          </p>

        </div>

        <button

          className="refresh-btn"

          onClick={loadFarmers}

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

          placeholder="Search farmer..."

          value={search}

          onChange={(e)=>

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

              <th>Name</th>

              <th>Email</th>

              <th>Phone</th>

              <th>Village</th>

              <th>Status</th>

              <th>Action</th>

            </tr>

          </thead>

          <tbody>

            {

              paginatedFarmers.length === 0

              ?

              (

                <tr>

                  <td

                    colSpan="6"

                  >

                    No Farmers Found

                  </td>

                </tr>

              )

              :

              paginatedFarmers.map(

                (farmer)=>(

                  <tr

                    key={farmer._id}

                  >

                    <td>

                      {farmer.name}

                    </td>

                    <td>

                      {farmer.email}

                    </td>

                    <td>

                      {farmer.phone}

                    </td>

                    <td>

                      {

                        farmer.village ||

                        "-"

                      }

                    </td>

                    <td>

                      <span

                        className={`status ${

                          farmer.isActive

                          ?

                          "success"

                          :

                          "danger"

                        }`}

                      >

                        {

                          farmer.isActive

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

      {/* PAGINATION */}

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

          Page

          {" "}

          {page}

          {" "}

          of

          {" "}

          {totalPages}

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

export default FarmerReport;