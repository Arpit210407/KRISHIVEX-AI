import {
    Line
} from "react-chartjs-2";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend
} from "chart.js";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend
);

function PriceChart(){

const data={

labels:[
"Mon",
"Tue",
"Wed",
"Thu",
"Fri",
"Sat",
"Sun"
],

datasets:[

{

label:"Wheat Price",

data:[
2320,
2360,
2390,
2425,
2440,
2465,
2495
],

borderColor:"#16a34a",

backgroundColor:"rgba(34,197,94,.2)",

fill:true,

tension:.4

}

]

};

return(

<div className="chart-card">

<h2>📈 Price Trend</h2>

<Line data={data}/>

</div>

);

}

export default PriceChart;