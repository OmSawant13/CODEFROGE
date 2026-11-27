import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Clock, Trophy, Users } from 'lucide-react';
import { contestApi } from '../api/contestApi';
import { getSocket } from '../api/socketClient';
import { DifficultyBadge } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

function formatCountdown(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function ContestDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const [contest, setContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState('');

  const loadLeaderboard = useCallback(async () => {
    try {
      const res = await contestApi.getContestLeaderboard(id, { limit: 50 });
      setLeaderboard(res.data.rankings);
    } catch {
      // Ignore
    }
  }, [id]);

  const loadContest = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes] = await Promise.all([contestApi.getContestById(id), loadLeaderboard()]);
      setContest(cRes.data.contest);
    } catch (err) {
      setError(err?.response?.data?.message || 'Contest not found.');
    } finally {
      setLoading(false);
    }
  }, [id, loadLeaderboard]);

  useEffect(() => {
    loadContest();
  }, [loadContest]);

  // Socket.io live leaderboard updates
  useEffect(() => {
    const socket = getSocket(accessToken);
    if (!socket.connected) socket.connect();
    socket.emit('contest:join', id);

    const onUpdate = (payload) => {
      if (payload.contestId === id) {
        loadLeaderboard();
      }
    };
    socket.on('contest:leaderboardUpdate', onUpdate);

    return () => {
      socket.emit('contest:leave', id);
      socket.off('contest:leaderboardUpdate', onUpdate);
    };
  }, [id, accessToken, loadLeaderboard]);

  // Countdown timer
  useEffect(() => {
    if (!contest) return undefined;
    const tick = () => {
      const now = Date.now();
      const target =
        contest.status === 'upcoming'
          ? new Date(contest.startTime).getTime()
          : new Date(contest.endTime).getTime();
      setCountdown(formatCountdown(target - now));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [contest]);

  const handleRegister = async () => {
    setRegistering(true);
    setError('');
    try {
      await contestApi.registerForContest(id);
      await loadContest();
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed.');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <Spinner label="Loading contest..." />;
  if (!contest) return <div className="p-10 text-center text-sm text-rose-400">{error}</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="rounded-xl border border-border-subtle bg-surface-secondary p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-500">
              {contest.status} contest
            </span>
            <h1 className="mt-1 text-2xl font-bold text-content-primary">{contest.title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-content-secondary">{contest.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-content-muted">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {contest.participantCount} registered
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {contest.durationMinutes} min
              </span>
              {contest.status !== 'completed' && (
                <span className="font-mono text-amber-400">
                  {contest.status === 'upcoming' ? 'Starts in ' : 'Ends in '}
                  {countdown}
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {contest.status !== 'completed' && !contest.isRegistered && (
              isAuthenticated ? (
                <button
                  type="button"
                  disabled={registering}
                  onClick={handleRegister}
                  className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {registering ? 'Registering...' : 'Register for Contest'}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Sign in to Register
                </Link>
              )
            )}
            {contest.isRegistered && (
              <span className="inline-block rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-400">
                Registered
              </span>
            )}
          </div>
        </div>
        {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Contest Problems */}
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <h2 className="text-sm font-semibold text-content-primary">Contest Problems</h2>
          {contest.problems?.length === 0 ? (
            <p className="mt-4 text-xs text-content-muted">
              Problems will be revealed once the contest starts.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {contest.problems.map((entry, idx) => (
                <Link
                  key={entry.problem._id}
                  to={`/problems/${entry.problem.slug}?contestId=${contest._id}`}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-xs hover:border-emerald-500/40"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-content-muted">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="font-medium text-content-primary">{entry.problem.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-amber-400">{entry.points} pts</span>
                    <DifficultyBadge difficulty={entry.problem.difficulty} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Live Contest Leaderboard */}
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-content-primary">
            <Trophy className="h-4 w-4 text-amber-400" />
            Contest Standings
          </h2>
          {leaderboard.length === 0 ? (
            <p className="mt-4 text-xs text-content-muted">No participants yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle text-content-muted">
                  <tr>
                    <th className="py-2">Rank</th>
                    <th className="py-2">User</th>
                    <th className="py-2">Solved</th>
                    <th className="py-2">Penalty</th>
                    <th className="py-2 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {leaderboard.map((row) => (
                    <tr key={row.userId}>
                      <td className="py-2 font-mono font-bold">#{row.rank}</td>
                      <td className="py-2 font-mono text-emerald-500">
                        <Link to={`/u/${row.username}`}>{row.username}</Link>
                      </td>
                      <td className="py-2 font-mono">{row.solvedCount}</td>
                      <td className="py-2 font-mono text-content-muted">{row.penalty}m</td>
                      <td className="py-2 text-right font-mono font-semibold text-amber-400">
                        {row.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
