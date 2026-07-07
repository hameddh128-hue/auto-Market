import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../lib/api";
import toast from "react-hot-toast";
import { FiSlash, FiCheck, FiTrash2 } from "react-icons/fi";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get("/admin/users");
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleBan = async (id) => {
    try {
      await api.put(`/admin/users/${id}/ban`);
      fetchUsers();
      toast.success("User status updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const deleteUser = async (id) => {
    if (!confirm("Delete this user and all their ads?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((p) => p.filter((u) => u._id !== id));
      toast.success("User deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <AdminLayout title="Manage Users">
      <h1 className="font-display text-2xl font-bold">Manage Users</h1>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 bg-sand text-xs uppercase text-slate-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {!loading && users.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.phone}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${u.isBanned ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                    {u.isBanned ? "Banned" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {u.role !== "admin" && (
                    <div className="flex gap-2">
                      <button onClick={() => toggleBan(u._id)} className="rounded border border-ink/15 p-1.5 hover:border-amber" title={u.isBanned ? "Unban" : "Ban"}>
                        {u.isBanned ? <FiCheck /> : <FiSlash />}
                      </button>
                      <button onClick={() => deleteUser(u._id)} className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50" title="Delete">
                        <FiTrash2 />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="p-4 text-sm text-slate-muted">Loading users...</p>}
      </div>
    </AdminLayout>
  );
}
