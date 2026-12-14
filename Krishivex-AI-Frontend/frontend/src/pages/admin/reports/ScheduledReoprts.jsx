import React, { useEffect, useState } from "react";
import api from "../../../services/api";
import {
  Plus,
  Trash2,
  Edit,
  RefreshCcw,
  Save,
} from "lucide-react";

function ScheduledReports() {

  const emptyForm = {
    reportType: "dashboard",
    format: "PDF",
    frequency: "daily",
    time: "09:00",
  };

  const [loading, setLoading] = useState(true);

  const [reports, setReports] = useState([]);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {

    loadReports();

  }, []);

  const loadReports = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(
        "/admin/reports/scheduled"
      );

      setReports(
        data.reports ||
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

  const handleChange = (e) => {

    setForm({

      ...form,

      [e.target.name]: e.target.value,

    });

  };

  const saveReport = async () => {

    try {

      if (editingId) {

        await api.put(

          `/admin/reports/scheduled/${editingId}`,

          form

        );

      }

      else {

        await api.post(

          "/admin/reports/scheduled",

          form

        );

      }

      setEditingId(null);

      setForm(emptyForm);

      loadReports();

    }

    catch (error) {

      console.error(error);

      alert("Unable to save schedule.");

    }

  };

  const editReport = (report) => {

    setEditingId(report._id);

    setForm({

      reportType: report.reportType,

      format: report.format,

      frequency: report.frequency,

      time: report.time,

    });

  };

  const deleteReport = async (id) => {

    if (

      !window.confirm(

        "Delete this scheduled report?"

      )

    ) {

      return;

    }

    try {

      await api.delete(

        `/admin/reports/scheduled/${id}`

      );

      loadReports();

    }

    catch (error) {

      console.error(error);

    }

  };

  if (loading) {

    return (

      <div className="loading">

        Loading Scheduled Reports...

      </div>

    );

  }

  return (

    <div className="scheduled-report">

      {/* HEADER */}

      <div className="report-header">

        <div>

          <h2>

            Scheduled Reports

          </h2>

          <p>

            Automatic Report Generation

          </p>

        </div>

        <button

          className="refresh-btn"

          onClick={loadReports}

        >

          <RefreshCcw size={18} />

          Refresh

        </button>

      </div>

      {/* FORM */}

      <div className="schedule-form">

        <select

          name="reportType"

          value={form.reportType}

          onChange={handleChange}

        >

          <option value="dashboard">

            Dashboard

          </option>

          <option value="farmers">

            Farmers

          </option>

          <option value="sellers">

            Sellers

          </option>

          <option value="products">

            Products

          </option>

          <option value="orders">

            Orders

          </option>

          <option value="finance">

            Finance

          </option>

        </select>

        <select

          name="format"

          value={form.format}

          onChange={handleChange}

        >

          <option value="PDF">

            PDF

          </option>

          <option value="Excel">

            Excel

          </option>

          <option value="CSV">

            CSV

          </option>

          <option value="Word">

            Word

          </option>

        </select>

        <select

          name="frequency"

          value={form.frequency}

          onChange={handleChange}

        >

          <option value="daily">

            Daily

          </option>

          <option value="weekly">

            Weekly

          </option>

          <option value="monthly">

            Monthly

          </option>

        </select>

        <input

          type="time"

          name="time"

          value={form.time}

          onChange={handleChange}

        />

        <button

          className="save-btn"

          onClick={saveReport}

        >

          {

            editingId

            ?

            <Edit size={18} />

            :

            <Plus size={18} />

          }

          {

            editingId

            ?

            "Update"

            :

            "Create"

          }

        </button>

      </div>

      {/* TABLE */}

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>

              <th>

                Report

              </th>

              <th>

                Format

              </th>

              <th>

                Frequency

              </th>

              <th>

                Time

              </th>

              <th>

                Actions

              </th>

            </tr>

          </thead>

          <tbody>

            {

              reports.length === 0

              ?

              (

                <tr>

                  <td

                    colSpan="5"

                  >

                    No Scheduled Reports

                  </td>

                </tr>

              )

              :

              reports.map(

                (report)=>(

                  <tr

                    key={report._id}

                  >

                    <td>

                      {

                        report.reportType

                      }

                    </td>

                    <td>

                      {

                        report.format

                      }

                    </td>

                    <td>

                      {

                        report.frequency

                      }

                    </td>

                    <td>

                      {

                        report.time

                      }

                    </td>

                    <td>

                      <button

                        className="icon-btn"

                        onClick={()=>

                          editReport(

                            report

                          )

                        }

                      >

                        <Edit size={18}/>

                      </button>

                      <button

                        className="icon-btn danger"

                        onClick={()=>

                          deleteReport(

                            report._id

                          )

                        }

                      >

                        <Trash2 size={18}/>

                      </button>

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

export default ScheduledReports;