import { useEffect, useMemo, useState } from "react";
import axios from "../../services/api";

import {
  Leaf,
  Bug,
  CloudSun,
  TrendingUp,
  Search,
  RefreshCw,
  Printer,
  Download,
} from "lucide-react";

import "../../Styles/admin/Reports.css";

function CropReports() {

  const token = localStorage.getItem("token");

  const [loading,setLoading]=useState(true);

  const [cropData,setCropData]=useState([]);

  const [diseaseData,setDiseaseData]=useState([]);

  const [yieldData,setYieldData]=useState([]);

  const [weatherData,setWeatherData]=useState([]);

  const [search,setSearch]=useState("");

  const [page,setPage]=useState(1);

  const rowsPerPage=10;

  useEffect(()=>{

      loadReports();

  },[]);

  const loadReports=async()=>{

      try{

          setLoading(true);

          const config={

              headers:{

                  Authorization:`Bearer ${token}`

              }

          };

          const [

              crop,

              disease,

              weather,

              yieldReport

          ]=await Promise.all([

              axios.get("/crop/history",config),

              axios.get("/disease-history",config),

              axios.get("/weather/history",config),

              axios.get("/yield/history",config)

          ]);

          setCropData(crop.data.data||[]);

          setDiseaseData(disease.data.data||[]);

          setWeatherData(weather.data.data||[]);

          setYieldData(yieldReport.data.data||[]);

      }

      catch(err){

          console.log(err);

      }

      finally{

          setLoading(false);

      }

  };

  const reports=useMemo(()=>{

      return cropData.filter(item=>{

          const key=search.toLowerCase();

          return(

              item.cropName?.toLowerCase().includes(key)||

              item.state?.toLowerCase().includes(key)||

              item.season?.toLowerCase().includes(key)

          );

      });

  },[cropData,search]);

  const totalPages=Math.ceil(

      reports.length/rowsPerPage

  );

  const currentRows=reports.slice(

      (page-1)*rowsPerPage,

      page*rowsPerPage

  );

  return(

      <div className="report-page">

          {/* Header */}

          <div className="report-header">

              <div>

                  <h1>

                      Crop Reports

                  </h1>

                  <p>

                      AI crop recommendation analytics

                  </p>

              </div>

              <div className="report-buttons">

                  <button onClick={loadReports}>

                      <RefreshCw size={18}/>

                      Refresh

                  </button>

                  <button onClick={()=>window.print()}>

                      <Printer size={18}/>

                      Print

                  </button>

                  <button>

                      <Download size={18}/>

                      Export

                  </button>

              </div>

          </div>

          {/* Summary */}

          <div className="summary-grid">

              <div className="summary-card">

                  <Leaf size={35}/>

                  <div>

                      <h2>

                          {cropData.length}

                      </h2>

                      <span>

                          Crop Predictions

                      </span>

                  </div>

              </div>

              <div className="summary-card">

                  <Bug size={35}/>

                  <div>

                      <h2>

                          {diseaseData.length}

                      </h2>

                      <span>

                          Diseases Detected

                      </span>

                  </div>

              </div>

              <div className="summary-card">

                  <CloudSun size={35}/>

                  <div>

                      <h2>

                          {weatherData.length}

                      </h2>

                      <span>

                          Weather Reports

                      </span>

                  </div>

              </div>

              <div className="summary-card">

                  <TrendingUp size={35}/>

                  <div>

                      <h2>

                          {yieldData.length}

                      </h2>

                      <span>

                          Yield Predictions

                      </span>

                  </div>

              </div>

          </div>

          {/* Search */}

          <div className="table-toolbar">

              <div className="search-box">

                  <Search size={18}/>

                  <input

                      type="text"

                      placeholder="Search Crop..."

                      value={search}

                      onChange={(e)=>setSearch(e.target.value)}

                  />

              </div>

          </div>
                    <div className="report-table-card">

              <table className="report-table">

                  <thead>

                      <tr>

                          <th>#</th>

                          <th>Crop</th>

                          <th>Season</th>

                          <th>State</th>

                          <th>Soil</th>

                          <th>Expected Yield</th>

                          <th>Date</th>

                      </tr>

                  </thead>

                  <tbody>

                  {loading ? (

                      <tr>

                          <td colSpan="7" className="loading-row">

                              Loading Crop Reports...

                          </td>

                      </tr>

                  ) : currentRows.length===0 ? (

                      <tr>

                          <td colSpan="7" className="loading-row">

                              No Reports Found

                          </td>

                      </tr>

                  ) : (

                      currentRows.map((item,index)=>(

                          <tr key={item._id}>

                              <td>

                                  {(page-1)*rowsPerPage+index+1}

                              </td>

                              <td>

                                  {item.cropName}

                              </td>

                              <td>

                                  {item.season}

                              </td>

                              <td>

                                  {item.state}

                              </td>

                              <td>

                                  {item.soilType}

                              </td>

                              <td>

                                  {item.expectedYield} Ton

                              </td>

                              <td>

                                  {

                                      new Date(

                                          item.createdAt

                                      ).toLocaleDateString()

                                  }

                              </td>

                          </tr>

                      ))

                  )}

                  </tbody>

              </table>

          </div>

          <div className="pagination">

              <button

              disabled={page===1}

              onClick={()=>setPage(page-1)}

              >

                  Previous

              </button>

              <span>

                  Page {page} of {totalPages||1}

              </span>

              <button

              disabled={page===totalPages||totalPages===0}

              onClick={()=>setPage(page+1)}

              >

                  Next

              </button>

          </div>

      </div>

  );

}

export default CropReports;