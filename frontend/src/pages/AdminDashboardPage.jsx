import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { problemApi } from '../api/problemApi';
import { DifficultyBadge } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, uRes, pRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers({ limit: 30 }),
        problemApi.getProblems({ limit: 50, includeUnpublished: 'true' }),
      ]);
      setStats(sRes.data.stats);
      setUsers(uRes.data.users);
      setProblems(pRes.data.problems);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRoleChange = async (userId, role, contestManagerApproved) => {
    const res = await adminApi.updateUserRole(userId, { role, contestManagerApproved });
    setUsers((prev) => prev.map((u) => (u.id === userId ? res.data.user : u)));
  };

  const handleDeleteProblem = async (problemId) => {
    await problemApi.deleteProblem(problemId);
    setProblems((prev) => prev.filter((p) => p._id !== problemId));
  };

  if (loading) return <Spinner label="Loading admin console..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-content-primary">
            <Shield className="h-6 w-6 text-emerald-500" />
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Manage problems, hidden test cases, contests, and user roles.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/problems/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            New Problem
          </Link>
          <Link
            to="/admin/contests/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-3.5 py-2 text-xs font-semibold text-content-primary hover:bg-surface-elevated"
          >
            <Plus className="h-4 w-4" />
            New Contest
          </Link>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Problems', value: stats.totalProblems },
            { label: 'Submissions', value: stats.totalSubmissions },
            { label: 'Acceptance Rate', value: `${stats.acceptanceRate}%` },
            { label: 'Contests', value: stats.totalContests },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-border-subtle bg-surface-secondary p-4">
              <p className="text-xs text-content-muted">{c.label}</p>
              <p className="mt-2 font-mono text-2xl font-bold text-content-primary">{c.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Problem Management */}
      <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
        <h2 className="text-sm font-semibold text-content-primary">Problems Catalog</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-subtle text-content-muted">
              <tr>
                <th className="py-2.5">Title</th>
                <th className="py-2.5">Difficulty</th>
                <th className="py-2.5">Acceptance</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {problems.map((p) => (
                <tr key={p._id}>
                  <td className="py-2.5 font-medium text-content-primary">
                    <Link to={`/problems/${p.slug}`} className="hover:text-emerald-400">
                      {p.title}
                    </Link>
                  </td>
                  <td className="py-2.5">
                    <DifficultyBadge difficulty={p.difficulty} />
                  </td>
                  <td className="py-2.5 font-mono text-content-secondary">{p.acceptanceRate}%</td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex items-center gap-3">
                      <Link
                        to={`/admin/problems/${p.slug}/edit`}
                        className="text-emerald-500 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteProblem(p._id)}
                        aria-label={`Delete ${p.title}`}
                        className="text-content-muted hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User & Role Management */}
      <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
        <h2 className="text-sm font-semibold text-content-primary">Users & RBAC</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-subtle text-content-muted">
              <tr>
                <th className="py-2.5">Username</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
                <th className="py-2.5">Contest Manager Approved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 font-mono text-emerald-500">{u.username}</td>
                  <td className="py-2.5 text-content-secondary">{u.email}</td>
                  <td className="py-2.5">
                    <select
                      aria-label={`Role for ${u.username}`}
                      value={u.role}
                      onChange={(e) =>
                        handleRoleChange(u.id, e.target.value, e.target.value === 'contest_manager')
                      }
                      className="rounded border border-border-subtle bg-surface px-2 py-1 text-xs"
                    >
                      <option value="student">student</option>
                      <option value="contest_manager">contest_manager</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-2.5">
                    {u.role === 'contest_manager' ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleRoleChange(u.id, u.role, !u.contestManagerApproved)
                        }
                        className={`rounded px-2.5 py-1 font-medium ${
                          u.contestManagerApproved
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {u.contestManagerApproved ? 'Approved' : 'Pending Approval'}
                      </button>
                    ) : (
                      <span className="text-content-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
