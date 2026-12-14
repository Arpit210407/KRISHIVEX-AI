import { useState } from "react";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import "../../Styles/seller/settings.css";

function Settings() {

  const [general, setGeneral] = useState({
    language: "English",
    timezone: "Asia/Kolkata",
    currency: "INR",
    dateFormat: "DD/MM/YYYY"
  });

  const [store, setStore] = useState({
    autoApproveOrders: true,
    allowCOD: true,
    enableReviews: true,
    vacationMode: false,
    lowStockAlert: true
  });

  const [tax, setTax] = useState({
    gstNumber: "09ABCDE1234F1Z5",
    gstRate: 18,
    invoicePrefix: "INV",
    invoiceStart: 1001
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: "30 Minutes"
  });

  return (

<div className="seller-layout">

<Sidebar/>

<div className="seller-main">

<Navbar/>

<div className="settings-page">

<div className="settings-header">

<h1>

Settings

</h1>

<p>

Manage your seller account configuration.

</p>

</div>

{/* General Settings */}

<div className="settings-card">

<h2>

General

</h2>

<div className="settings-grid">

<div>

<label>

Language

</label>

<select
value={general.language}
onChange={(e)=>
setGeneral({
...general,
language:e.target.value
})
}
>

<option>English</option>

<option>Hindi</option>

</select>

</div>

<div>

<label>

Timezone

</label>

<select
value={general.timezone}
onChange={(e)=>
setGeneral({
...general,
timezone:e.target.value
})
}
>

<option>Asia/Kolkata</option>

<option>UTC</option>

</select>

</div>

<div>

<label>

Currency

</label>

<select
value={general.currency}
onChange={(e)=>
setGeneral({
...general,
currency:e.target.value
})
}
>

<option>INR</option>

<option>USD</option>

<option>EUR</option>

</select>

</div>

<div>

<label>

Date Format

</label>

<select
value={general.dateFormat}
onChange={(e)=>
setGeneral({
...general,
dateFormat:e.target.value
})
}
>

<option>DD/MM/YYYY</option>

<option>MM/DD/YYYY</option>

<option>YYYY-MM-DD</option>

</select>

</div>

</div>

</div>
          {/* Store Settings */}

          <div className="settings-card">

            <h2>Store Settings</h2>

            <div className="settings-toggle-list">

              <label className="setting-item">

                <span>Auto Approve Orders</span>

                <input
                  type="checkbox"
                  checked={store.autoApproveOrders}
                  onChange={() =>
                    setStore({
                      ...store,
                      autoApproveOrders: !store.autoApproveOrders,
                    })
                  }
                />

              </label>

              <label className="setting-item">

                <span>Allow Cash on Delivery (COD)</span>

                <input
                  type="checkbox"
                  checked={store.allowCOD}
                  onChange={() =>
                    setStore({
                      ...store,
                      allowCOD: !store.allowCOD,
                    })
                  }
                />

              </label>

              <label className="setting-item">

                <span>Enable Product Reviews</span>

                <input
                  type="checkbox"
                  checked={store.enableReviews}
                  onChange={() =>
                    setStore({
                      ...store,
                      enableReviews: !store.enableReviews,
                    })
                  }
                />

              </label>

              <label className="setting-item">

                <span>Vacation Mode</span>

                <input
                  type="checkbox"
                  checked={store.vacationMode}
                  onChange={() =>
                    setStore({
                      ...store,
                      vacationMode: !store.vacationMode,
                    })
                  }
                />

              </label>

              <label className="setting-item">

                <span>Low Stock Alerts</span>

                <input
                  type="checkbox"
                  checked={store.lowStockAlert}
                  onChange={() =>
                    setStore({
                      ...store,
                      lowStockAlert: !store.lowStockAlert,
                    })
                  }
                />

              </label>

            </div>

          </div>

          {/* Tax & GST */}

          <div className="settings-card">

            <h2>Tax & GST</h2>

            <div className="settings-grid">

              <div>

                <label>GST Number</label>

                <input
                  value={tax.gstNumber}
                  onChange={(e)=>
                    setTax({
                      ...tax,
                      gstNumber:e.target.value
                    })
                  }
                />

              </div>

              <div>

                <label>GST Rate (%)</label>

                <input
                  type="number"
                  value={tax.gstRate}
                  onChange={(e)=>
                    setTax({
                      ...tax,
                      gstRate:e.target.value
                    })
                  }
                />

              </div>

              <div>

                <label>Invoice Prefix</label>

                <input
                  value={tax.invoicePrefix}
                  onChange={(e)=>
                    setTax({
                      ...tax,
                      invoicePrefix:e.target.value
                    })
                  }
                />

              </div>

              <div>

                <label>Starting Invoice Number</label>

                <input
                  type="number"
                  value={tax.invoiceStart}
                  onChange={(e)=>
                    setTax({
                      ...tax,
                      invoiceStart:e.target.value
                    })
                  }
                />

              </div>

            </div>

          </div>

          {/* Security */}

          <div className="settings-card">

            <h2>Security</h2>

            <div className="settings-toggle-list">

              <label className="setting-item">

                <span>Enable Two-Factor Authentication</span>

                <input
                  type="checkbox"
                  checked={security.twoFactor}
                  onChange={() =>
                    setSecurity({
                      ...security,
                      twoFactor: !security.twoFactor,
                    })
                  }
                />

              </label>

              <label className="setting-item">

                <span>Login Alerts</span>

                <input
                  type="checkbox"
                  checked={security.loginAlerts}
                  onChange={() =>
                    setSecurity({
                      ...security,
                      loginAlerts: !security.loginAlerts,
                    })
                  }
                />

              </label>

              <div>

                <label>Session Timeout</label>

                <select
                  value={security.sessionTimeout}
                  onChange={(e)=>
                    setSecurity({
                      ...security,
                      sessionTimeout:e.target.value
                    })
                  }
                >

                  <option>15 Minutes</option>

                  <option>30 Minutes</option>

                  <option>1 Hour</option>

                  <option>4 Hours</option>

                </select>

              </div>

            </div>

          </div>

          <div className="settings-actions">

            <button className="save-settings-btn">

              Save Settings

            </button>

            <button className="reset-settings-btn">

              Reset to Default

            </button>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Settings;