import { useState } from "react";
import api from "../../services/api";

function AddAdminModal({ close, reload }) {

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
  });

  const submit = async (e) => {

    e.preventDefault();

    try {

      await api.post("/admin/admins", form);

      reload();

      close();

    } catch (err) {

      alert(err.response?.data?.message);

    }

  };

  return (

    <div className="modal-bg">

      <div className="modal">

        <h2>Create Admin</h2>

        <form onSubmit={submit}>

          <input
            placeholder="Name"
            required
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
              })
            }
          />

          <input
            placeholder="Email"
            required
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />

          <input
            placeholder="Mobile"
            required
            onChange={(e) =>
              setForm({
                ...form,
                mobile: e.target.value,
              })
            }
          />

          <input
            type="password"
            placeholder="Password"
            required
            onChange={(e) =>
              setForm({
                ...form,
                password: e.target.value,
              })
            }
          />

          <div className="btn-row">

            <button type="submit">
              Create
            </button>

            <button
              type="button"
              onClick={close}
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>

  );

}

export default AddAdminModal;