import React, { useEffect, useState } from "react";
import api from "../../services/api";

import {
    CalendarDays,
    Clock,
    FileText,
    Save,
    Trash2,
    Pencil,
    Plus
} from "lucide-react";

function ScheduledReports() {

    const emptyForm = {

        reportType: "dashboard",

        format: "pdf",

        frequency: "daily",

        time: "09:00"

    };

    const [reports, setReports] = useState([]);

    const [form, setForm] = useState(emptyForm);

    const [editing, setEditing] = useState(null);

    useEffect(() => {

        loadReports();

    }, []);

    const loadReports = async () => {

        try {

            const res = await api.get(
                "/admin/reports/scheduled"
            );

            setReports(
                res.data.reports || []
            );

        }

        catch (err) {

            console.log(err);

        }

    };

    const saveReport = async () => {

        try {

            if (editing) {

                await api.put(

                    `/admin/reports/scheduled/${editing}`,

                    form

                );

            }

            else {

                await api.post(

                    "/admin/reports/scheduled",

                    form

                );

            }

            setEditing(null);

            setForm(emptyForm);

            loadReports();

        }

        catch (err) {

            console.log(err);

        }

    };

    const editReport = (item) => {

        setEditing(item._id);

        setForm({

            reportType: item.reportType,

            format: item.format,

            frequency: item.frequency,

            time: item.time

        });

    };

    const deleteReport = async (id) => {

        if (!window.confirm("Delete this schedule?"))

            return;

        try {

            await api.delete(

                `/admin/reports/scheduled/${id}`

            );

            loadReports();

        }

        catch (err) {

            console.log(err);

        }

    };

    return (

        <div className="schedule-card">

            <div className="section-title">

                <h2>

                    Scheduled Reports

                </h2>

                <p>

                    Automatic report generation

                </p>

            </div>

            <div className="schedule-form">

                <div>

                    <label>

                        <FileText size={16}/>

                        Report

                    </label>

                    <select

                        value={form.reportType}

                        onChange={(e)=>

                            setForm({

                                ...form,

                                reportType:e.target.value

                            })

                        }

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

                </div>

                <div>

                    <label>

                        Export Format

                    </label>

                    <select

                        value={form.format}

                        onChange={(e)=>

                            setForm({

                                ...form,

                                format:e.target.value

                            })

                        }

                    >

                        <option value="pdf">

                            PDF

                        </option>

                        <option value="excel">

                            Excel

                        </option>

                        <option value="csv">

                            CSV

                        </option>

                        <option value="word">

                            Word

                        </option>

                    </select>

                </div>

                <div>

                    <label>

                        <CalendarDays size={16}/>

                        Frequency

                    </label>

                    <select

                        value={form.frequency}

                        onChange={(e)=>

                            setForm({

                                ...form,

                                frequency:e.target.value

                            })

                        }

                    >

                        <option>

                            daily

                        </option>

                        <option>

                            weekly

                        </option>

                        <option>

                            monthly

                        </option>

                    </select>

                </div>

                <div>

                    <label>

                        <Clock size={16}/>

                        Time

                    </label>

                    <input

                        type="time"

                        value={form.time}

                        onChange={(e)=>

                            setForm({

                                ...form,

                                time:e.target.value

                            })

                        }

                    />

                </div>

                <button

                    className="save-report"

                    onClick={saveReport}

                >

                    {

                        editing ?

                        <Save size={18}/>

                        :

                        <Plus size={18}/>

                    }

                    {

                        editing ?

                        "Update"

                        :

                        "Create"

                    }

                </button>

            </div>

            <table className="schedule-table">

                <thead>

                    <tr>

                        <th>Report</th>

                        <th>Format</th>

                        <th>Frequency</th>

                        <th>Time</th>

                        <th>Actions</th>

                    </tr>

                </thead>

                <tbody>

                    {

                        reports.map(item=>(

                            <tr key={item._id}>

                                <td>

                                    {item.reportType}

                                </td>

                                <td>

                                    {item.format.toUpperCase()}

                                </td>

                                <td>

                                    {item.frequency}

                                </td>

                                <td>

                                    {item.time}

                                </td>

                                <td>

                                    <button

                                        onClick={()=>

                                            editReport(item)

                                        }

                                    >

                                        <Pencil size={16}/>

                                    </button>

                                    <button

                                        onClick={()=>

                                            deleteReport(item._id)

                                        }

                                    >

                                        <Trash2 size={16}/>

                                    </button>

                                </td>

                            </tr>

                        ))

                    }

                </tbody>

            </table>

        </div>

    );

}

export default ScheduledReports;