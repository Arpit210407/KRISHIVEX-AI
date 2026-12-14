import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import {
  IndianRupee,
  CreditCard,
  Wallet,
  TrendingUp,
  TrendingDown,
  RefreshCcw,
} from "lucide-react";

function FinanceReports() {

  const [loading, setLoading] = useState(true);

  const [finance, setFinance] = useState({

    totalRevenue: 0,

    totalCommission: 0,

    totalWithdrawals: 0,

    pendingWithdrawals: 0,

    completedWithdrawals: 0,

    monthlyRevenue: [],

    monthlyCommission: []

  });

  useEffect(() => {

    loadFinance();

  }, []);

  const loadFinance = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(

        "/admin/reports/finance"

      );

      setFinance({

        totalRevenue:

          data.totalRevenue || 0,

        totalCommission:

          data.totalCommission || 0,

        totalWithdrawals:

          data.totalWithdrawals || 0,

        pendingWithdrawals:

          data.pendingWithdrawals || 0,

        completedWithdrawals:

          data.completedWithdrawals || 0,

        monthlyRevenue:

          data.monthlyRevenue || [],

        monthlyCommission:

          data.monthlyCommission || []

      });

    }

    catch (err) {

      console.error(err);

    }

    finally {

      setLoading(false);

    }

  };

  if (loading) {

    return (

      <div className="finance-loading">

        Loading Finance Report...

      </div>

    );

  }

  return (

    <div className="finance-report">

      <div className="finance-header">

        <h2>

          Finance Reports

        </h2>

        <button

          className="refresh-btn"

          onClick={loadFinance}

        >

          <RefreshCcw size={18} />

          Refresh

        </button>

      </div>

      <div className="finance-cards">

        <div className="finance-card revenue">

          <IndianRupee size={34} />

          <div>

            <h3>

              ₹{finance.totalRevenue.toLocaleString()}

            </h3>

            <span>

              Total Revenue

            </span>

          </div>

        </div>

        <div className="finance-card commission">

          <Wallet size={34} />

          <div>

            <h3>

              ₹{finance.totalCommission.toLocaleString()}

            </h3>

            <span>

              Commission

            </span>

          </div>

        </div>

        <div className="finance-card withdraw">

          <CreditCard size={34} />

          <div>

            <h3>

              ₹{finance.totalWithdrawals.toLocaleString()}

            </h3>

            <span>

              Withdrawals

            </span>

          </div>

        </div>

        <div className="finance-card success">

          <TrendingUp size={34} />

          <div>

            <h3>

              {finance.completedWithdrawals}

            </h3>

            <span>

              Completed

            </span>

          </div>

        </div>

        <div className="finance-card pending">

          <TrendingDown size={34} />

          <div>

            <h3>

              {finance.pendingWithdrawals}

            </h3>

            <span>

              Pending

            </span>

          </div>

        </div>

      </div>

      <div className="finance-table">

        <h3>

          Monthly Revenue

        </h3>

        <table>

          <thead>

            <tr>

              <th>

                Month

              </th>

              <th>

                Revenue

              </th>

              <th>

                Commission

              </th>

            </tr>

          </thead>

          <tbody>

            {

              finance.monthlyRevenue.length === 0

              ?

              (

                <tr>

                  <td colSpan="3">

                    No Data Available

                  </td>

                </tr>

              )

              :

              finance.monthlyRevenue.map(

                (item,index)=>(

                  <tr key={index}>

                    <td>

                      {item.month}

                    </td>

                    <td>

                      ₹{item.revenue}

                    </td>

                    <td>

                      ₹{

                        finance.monthlyCommission[index]

                        ?.commission || 0

                      }

                    </td>

                  </tr>

                )

              )

            }

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default FinanceReports;