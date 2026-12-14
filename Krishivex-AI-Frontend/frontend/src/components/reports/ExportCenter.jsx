import React, { useState } from "react";
import api from "../../services/api";

import {
  FileText,
  FileSpreadsheet,
  FileArchive,
  File,
  Download,
  Loader2,
} from "lucide-react";

function ExportCenter() {

  const [loading, setLoading] = useState("");

  const downloadFile = async (type) => {

    try {

      setLoading(type);

      const response = await api.get(

        `/admin/reports/export/${type}`,

        {
          responseType: "blob",
        }

      );

      const blob = new Blob([response.data]);

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = `Krishivex_Report.${

        type === "pdf"

          ? "pdf"

          : type === "excel"

          ? "xlsx"

          : type === "csv"

          ? "csv"

          : "docx"

      }`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    }

    catch (err) {

      console.error(err);

      alert("Failed to export report.");

    }

    finally {

      setLoading("");

    }

  };

  const exports = [

    {
      title: "PDF Report",
      type: "pdf",
      color: "#DC2626",
      icon: <FileText size={36} />,
    },

    {
      title: "Excel Report",
      type: "excel",
      color: "#16A34A",
      icon: <FileSpreadsheet size={36} />,
    },

    {
      title: "CSV Report",
      type: "csv",
      color: "#2563EB",
      icon: <FileArchive size={36} />,
    },

    {
      title: "Word Report",
      type: "word",
      color: "#7C3AED",
      icon: <File size={36} />,
    },

  ];

  return (

    <div className="export-card">

      <div className="section-title">

        <h2>

          Export Center

        </h2>

        <p>

          Download reports in different formats

        </p>

      </div>

      <div className="export-grid">

        {

          exports.map((item)=>(

            <div

              key={item.type}

              className="export-item"

            >

              <div

                className="export-icon"

                style={{

                  background:item.color

                }}

              >

                {item.icon}

              </div>

              <h3>

                {item.title}

              </h3>

              <button

                onClick={()=>

                  downloadFile(

                    item.type

                  )

                }

              >

                {

                  loading===item.type

                  ?

                  <Loader2

                    className="spin"

                    size={18}

                  />

                  :

                  <Download

                    size={18}

                  />

                }

                {

                  loading===item.type

                  ?

                  "Exporting..."

                  :

                  "Download"

                }

              </button>

            </div>

          ))

        }

      </div>

    </div>

  );

}

export default ExportCenter;