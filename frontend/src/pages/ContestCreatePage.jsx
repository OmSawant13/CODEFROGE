import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { contestApi } from '../api/contestApi';
import { problemApi } from '../api/problemApi';
import { DifficultyBadge } from '../components/common/Badges';

export default function ContestCreatePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [problems, setProblems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    problemApi.getProblems({ limit: 50 }).then((res) => setProblems(res.data.problems));
  }, []);

  const toggleProblem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await contestApi.createContest({
        title,
        description,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        problemIds: selectedIds.map((pid, idx) => ({
          problemId: pid,
          points: 100,
          order: idx,
        })),
      });
      navigate(`/contests/${res.data.contest._id}`);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create contest.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-content-primary">Create Coding Contest</h1>
      <p className="mt-1 text-sm text-content-secondary">
        Schedule a timed algorithmic contest and select problems.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="block text-xs font-medium text-content-secondary">Contest Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="CodeForge Weekly Round #1"
            className="cf-input mt-1"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-content-secondary">Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="cf-input mt-1"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-content-secondary">Start Time</label>
            <input
              type="datetime-local"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="cf-input mt-1"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-content-secondary">End Time</label>
            <input
              type="datetime-local"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="cf-input mt-1"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-content-secondary">
            Select Problems ({selectedIds.length} selected)
          </span>
          <div className="mt-2 max-h-60 space-y-2 overflow-y-auto rounded-lg border border-border-subtle bg-surface-secondary p-3">
            {problems.map((p) => (
              <label
                key={p._id}
                className="flex cursor-pointer items-center justify-between rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p._id)}
                    onChange={() => toggleProblem(p._id)}
                    className="accent-emerald-500"
                  />
                  <span className="font-medium text-content-primary">{p.title}</span>
                </div>
                <DifficultyBadge difficulty={p.difficulty} />
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/contests')}
            className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-medium text-content-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || selectedIds.length === 0}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Contest'}
          </button>
        </div>
      </form>
    </div>
  );
}
