import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bookmark, Calendar, CheckCircle2, Edit3, Flame, Trophy } from 'lucide-react';
import { userApi } from '../api/userApi';
import { setSession } from '../store/slices/authSlice';
import { DifficultyBadge, VerdictBadge } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

export default function ProfilePage() {
  const { username } = useParams();
  const dispatch = useDispatch();
  const { user: currentUser, accessToken } = useSelector((state) => state.auth);
  const isOwnProfile = currentUser?.username === username?.toLowerCase();

  const [data, setData] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [bioInput, setBioInput] = useState('');
  const [avatarInput, setAvatarInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await userApi.getPublicProfile(username);
        if (!cancelled) {
          setData(res.data);
          setBioInput(res.data.profile.bio || '');
          setAvatarInput(res.data.profile.avatar || '');
        }
        if (isOwnProfile) {
          const bmRes = await userApi.getBookmarks();
          if (!cancelled) setBookmarks(bmRes.data.bookmarks);
        }
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'User not found.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [username, isOwnProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userApi.updateProfile({ bio: bioInput, avatar: avatarInput });
      setData((prev) => ({ ...prev, profile: { ...prev.profile, ...res.data.user } }));
      if (isOwnProfile && accessToken) {
        dispatch(setSession({ user: res.data.user, accessToken }));
      }
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading profile..." />;
  if (error || !data) {
    return <div className="p-12 text-center text-sm text-rose-400">{error}</div>;
  }

  const { profile, stats, recentSubmissions } = data;
  const activityMap = new Map(
    (stats.activityHeatmap || []).map((item) => [item.date, item.submissions])
  );

  // Build last 84 days (12 weeks) heatmap cells
  const heatmapDays = [];
  for (let i = 83; i >= 0; i -= 1) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const count = activityMap.get(iso) || 0;
    heatmapDays.push({ date: iso, count });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header Card */}
      <div className="rounded-xl border border-border-subtle bg-surface-secondary p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.username}
                className="h-16 w-16 rounded-full border border-border-subtle object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-2xl font-bold text-emerald-500">
                {profile.username[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-mono text-xl font-bold text-content-primary">
                {profile.username}
              </h1>
              <p className="mt-1 text-sm text-content-secondary">
                {profile.bio || 'No biography set yet.'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-content-muted">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined {new Date(profile.createdAt).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  Rank #{stats.globalRank}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-emerald-500" />
                  Streak {profile.currentStreak}d (Best {profile.longestStreak}d)
                </span>
              </div>
            </div>
          </div>

          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-content-primary hover:border-emerald-500/40"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          )}
        </div>

        {editing && (
          <form onSubmit={handleSaveProfile} className="mt-5 grid gap-3 border-t border-border-subtle pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-bio" className="block text-xs font-medium text-content-secondary">
                Bio
              </label>
              <input
                id="profile-bio"
                type="text"
                maxLength={300}
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                className="cf-input mt-1 text-xs"
              />
            </div>
            <div>
              <label htmlFor="profile-avatar" className="block text-xs font-medium text-content-secondary">
                Avatar URL
              </label>
              <input
                id="profile-avatar"
                type="url"
                value={avatarInput}
                onChange={(e) => setAvatarInput(e.target.value)}
                placeholder="https://..."
                className="cf-input mt-1 text-xs"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Metrics + Language Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-content-primary">Solved Breakdown</h2>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {profile.totalSolved} Solved • {stats.acceptanceRate}% Acceptance
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-border-subtle bg-surface p-3">
              <p className="text-xs text-emerald-400">Easy</p>
              <p className="mt-1 font-mono text-lg font-bold text-content-primary">
                {profile.easySolved}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface p-3">
              <p className="text-xs text-amber-400">Medium</p>
              <p className="mt-1 font-mono text-lg font-bold text-content-primary">
                {profile.mediumSolved}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface p-3">
              <p className="text-xs text-rose-400">Hard</p>
              <p className="mt-1 font-mono text-lg font-bold text-content-primary">
                {profile.hardSolved}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-content-secondary">
              Activity Heatmap (Last 12 Weeks)
            </h3>
            <div className="mt-2 grid grid-cols-12 gap-1.5">
              {heatmapDays.map((day) => {
                const bg =
                  day.count === 0
                    ? 'bg-surface'
                    : day.count <= 2
                      ? 'bg-emerald-900/70'
                      : day.count <= 5
                        ? 'bg-emerald-600'
                        : 'bg-emerald-400';
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} submission(s)`}
                    className={`h-3.5 rounded-sm border border-border-subtle ${bg}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <h2 className="text-sm font-semibold text-content-primary">Language Usage (Accepted)</h2>
          {stats.languageStats?.length > 0 ? (
            <div className="mt-4 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.languageStats}>
                  <XAxis dataKey="language" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      border: '1px solid #1f2937',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="solvedProblems" name="Problems Solved" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-12 text-center text-xs text-content-muted">
              No accepted submissions yet.
            </p>
          )}
        </div>
      </div>

      {/* Recent Submissions & Bookmarks */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <h2 className="text-sm font-semibold text-content-primary">Recent Submissions</h2>
          <div className="mt-3 space-y-2">
            {recentSubmissions.length === 0 ? (
              <p className="text-xs text-content-muted">No submissions recorded.</p>
            ) : (
              recentSubmissions.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs"
                >
                  <Link
                    to={s.problemId ? `/problems/${s.problemId.slug}` : '#'}
                    className="font-medium text-content-primary hover:text-emerald-400"
                  >
                    {s.problemId?.title || 'Problem'}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-content-muted">{s.language}</span>
                    <VerdictBadge verdict={s.verdict} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {isOwnProfile && (
          <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-content-primary">
              <Bookmark className="h-4 w-4 text-amber-400" />
              Bookmarked Problems
            </h2>
            <div className="mt-3 space-y-2">
              {bookmarks.length === 0 ? (
                <p className="text-xs text-content-muted">No bookmarked problems yet.</p>
              ) : (
                bookmarks.map((bm) => (
                  <Link
                    key={bm.id}
                    to={`/problems/${bm.problem.slug}`}
                    className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs hover:border-emerald-500/40"
                  >
                    <span className="font-medium text-content-primary">{bm.problem.title}</span>
                    <DifficultyBadge difficulty={bm.problem.difficulty} />
                  </Link>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
