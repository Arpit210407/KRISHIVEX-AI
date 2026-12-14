import { useEffect, useState } from "react";
import api from "../../services/api";

function EditAdminModal({ id, close, reload }) {
  const [permissions, setPermissions] = useState({});

  useEffect(() => {
    fetchAdmin();
  }, []);

  const fetchAdmin = async () => {
    try {
      const { data } = await api.get(`/admin/admins/${id}`);

      if (data.success) {
        setPermissions(data.admin.permissions);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (key) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const savePermissions = async () => {
    try {
      await api.put(`/admin/admins/${id}/permissions`, {
        permissions,
      });

      alert("Permissions updated successfully.");

      reload();
      close();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update permissions.");
    }
  };

  return (
    <div className="modal-bg">
      <div className="modal">

        <h2>Edit Admin Permissions</h2>

        {Object.keys(permissions).map((key) => (
          <label key={key} className="permission-item">
            <input
              type="checkbox"
              checked={permissions[key]}
              onChange={() => handleChange(key)}
            />
            {key}
          </label>
        ))}

        <div className="btn-row">
          <button onClick={savePermissions}>
            Save
          </button>

          <button onClick={close}>
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
}

export default EditAdminModal;