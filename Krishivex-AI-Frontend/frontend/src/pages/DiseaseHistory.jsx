import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import api from "../services/api";

function DiseaseHistory() {

  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const response = await api.get(
        "/disease-history/history"
      );

      setHistory(response.data);

    } catch (error) {
      console.error(error);
    }
  };

  const deleteHistory = async (id) => {
    try {

      await api.delete(
        `/disease-history/${id}`
      );

      fetchHistory();

    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <Layout>

      <div className="dashboard">

        <h1>🦠 Disease History</h1>

        <table className="history-table">

          <thead>

            <tr>
              <th>Disease</th>
              <th>Confidence</th>
              <th>Treatment</th>
              <th>Pesticide</th>
              <th>Date</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {history.map((item) => (

              <tr key={item._id}>

                <td>{item.disease}</td>

                <td>{item.confidence}</td>

                <td>{item.treatment}</td>

                <td>{item.pesticide}</td>

                <td>
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>

                <td>

                  <button
                    onClick={() =>
                      deleteHistory(item._id)
                    }
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </Layout>
  );
}

export default DiseaseHistory;