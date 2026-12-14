import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/Schemes.css";

const API = "http://localhost:5000/api/admin";

function Schemes() {
  const token = localStorage.getItem("token");

  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    state: "All India",
    eligibility: "",
    benefits: "",
    applyLink: "",
    lastDate: "",
  });

  useEffect(() => {
    loadSchemes();
  }, []);

  const loadSchemes = async () => {
    try {
      const { data } = await axios.get(
        `${API}/schemes`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSchemes(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const addScheme = async () => {
    try {
      await axios.post(
        `${API}/schemes`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setForm({
        title: "",
        category: "",
        description: "",
        state: "All India",
        eligibility: "",
        benefits: "",
        applyLink: "",
        lastDate: "",
      });

      loadSchemes();
    } catch (err) {
      console.log(err);
    }
  };

  const deleteScheme = async (id) => {
    if (!window.confirm("Delete this scheme?")) return;

    try {
      await axios.delete(
        `${API}/schemes/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      loadSchemes();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="schemes-page">

      <div className="page-header">
        <h1>Government Schemes</h1>
      </div>

      <div className="scheme-form">

        <input
          name="title"
          placeholder="Scheme Name"
          value={form.title}
          onChange={handleChange}
        />

        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
        />

        <input
          name="state"
          placeholder="State"
          value={form.state}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />

        <textarea
          name="eligibility"
          placeholder="Eligibility"
          value={form.eligibility}
          onChange={handleChange}
        />

        <textarea
          name="benefits"
          placeholder="Benefits"
          value={form.benefits}
          onChange={handleChange}
        />

        <input
          name="applyLink"
          placeholder="Apply Link"
          value={form.applyLink}
          onChange={handleChange}
        />

        <input
          type="date"
          name="lastDate"
          value={form.lastDate}
          onChange={handleChange}
        />

        <button onClick={addScheme}>
          Add Scheme
        </button>

      </div>

      <div className="scheme-table">

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>

            <thead>
              <tr>
                <th>Scheme</th>
                <th>Category</th>
                <th>State</th>
                <th>Last Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {schemes.map((item) => (

                <tr key={item._id}>

                  <td>{item.title}</td>

                  <td>{item.category}</td>

                  <td>{item.state}</td>

                  <td>{item.lastDate}</td>

                  <td>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteScheme(item._id)
                      }
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>
        )}

      </div>

    </div>
  );
}

export default Schemes;