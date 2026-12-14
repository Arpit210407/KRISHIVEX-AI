import React, { useEffect, useState } from "react";
import {
    Search,
    Bell,
    Moon,
    RefreshCw,
    Calendar,
    Menu,
    ChevronDown
} from "lucide-react";

import "../../Styles/admin/Reports.css";

function ReportsHeader() {

    const [today, setToday] = useState("");

    useEffect(() => {

        const date = new Date();

        setToday(

            date.toLocaleDateString(

                "en-IN",

                {

                    day: "2-digit",

                    month: "short",

                    year: "numeric"

                }

            )

        );

    }, []);

    return (

        <header className="reports-header">

            <div className="reports-left">

                <button className="menu-btn">

                    <Menu size={22}/>

                </button>

                <div>

                    <h1>

                        Reports & Analytics

                    </h1>

                    <p>

                        Dashboard /

                        Reports & Analytics

                    </p>

                </div>

            </div>

            <div className="reports-center">

                <div className="search-box">

                    <Search size={18}/>

                    <input

                        type="text"

                        placeholder="Search reports, orders, farmers..."

                    />

                </div>

            </div>

            <div className="reports-right">

                <button className="circle-btn">

                    <RefreshCw size={20}/>

                </button>

                <button className="circle-btn">

                    <Moon size={20}/>

                </button>

                <button className="circle-btn notification">

                    <Bell size={20}/>

                    <span>

                        3

                    </span>

                </button>

                <button className="date-btn">

                    <Calendar size={18}/>

                    {today}

                </button>

                <div className="profile-box">

                    <img

                        src="https://ui-avatars.com/api/?name=Admin"

                        alt="Admin"

                    />

                    <div>

                        <h4>

                            Super Admin

                        </h4>

                        <p>

                            Administrator

                        </p>

                    </div>

                    <ChevronDown size={18}/>

                </div>

            </div>

        </header>

    );

}

export default ReportsHeader;