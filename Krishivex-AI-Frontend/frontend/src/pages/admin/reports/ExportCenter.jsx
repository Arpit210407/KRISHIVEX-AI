import React, { useState } from "react";
import api from "../../../services/api";
import {
  FileText,
  FileSpreadsheet,
  FileArchive,
  FileType,
  Loader2,
} from "lucide-react";

function ExportCenter() {

  const [loading, setLoading] = useState("");

  const exportReport = async (type) => {

    try {

      setLoading(type);

      const response = await api.get(

        `/admin/reports/export/${type}`,

        {

          params: {

            type: "dashboard",

          },

          responseType: "blob",

        }

      );

      const blob = new Blob([

        response.data,

      ]);

      const url =

        window.URL.createObjectURL(blob);

      const link =

        document.createElement("a");

      link.href = url;

      const extension =

        type === "excel"

          ? "xlsx"

          : type === "word"

          ? "docx"

          : type;

      link.download =

        `report.${extension}`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    }

    catch (error) {

      console.error(error);

      alert("Export failed.");

    }

    finally {

      setLoading("");

    }

  };

  return (

    <div className="export-center">

      <button

        className="export-btn pdf"

        disabled={loading !== ""}

        onClick={() =>

          exportReport("pdf")

        }

      >

        {

          loading === "pdf"

          ?

          <Loader2

            size={18}

            className="spin"

          />

          :

          <FileText size={18} />

        }

        PDF

      </button>

      <button

        className="export-btn excel"

        disabled={loading !== ""}

        onClick={() =>

          exportReport("excel")

        }

      >

        {

          loading === "excel"

          ?

          <Loader2

            size={18}

            className="spin"

          />

          :

          <FileSpreadsheet

            size={18}

          />

        }

        Excel

      </button>

      <button

        className="export-btn csv"

        disabled={loading !== ""}

        onClick={() =>

          exportReport("csv")

        }

      >

        {

          loading === "csv"

          ?

          <Loader2

            size={18}

            className="spin"

          />

          :

          <FileArchive

            size={18}

          />

        }

        CSV

      </button>

      <button

        className="export-btn word"

        disabled={loading !== ""}

        onClick={() =>

          exportReport("word")

        }

      >

        {

          loading === "word"

          ?

          <Loader2

            size={18}

            className="spin"

          />

          :

          <FileType

            size={18}

          />

        }

        Word

      </button>

    </div>

  );

}

export default ExportCenter;