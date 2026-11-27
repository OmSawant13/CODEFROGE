import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { MessageSquare, ThumbsUp, Trash2 } from 'lucide-react';
import { problemApi } from '../../api/problemApi';
import Spinner from '../common/Spinner';

export default function ProblemDiscussionsTab({ problemId }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDiscussions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await problemApi.getDiscussions(problemId, { page: 1, limit: 20 });
      setDiscussions(res.data.discussions);
    } catch {
      // Handle quietly
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    if (problemId) loadDiscussions();
  }, [problemId, loadDiscussions]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await problemApi.createDiscussion(problemId, { title, content });
      setDiscussions((prev) => [res.data.discussion, ...prev]);
      setTitle('');
      setContent('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e, parentId) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await problemApi.createDiscussion(problemId, {
        content: replyContent,
        parentCommentId: parentId,
      });
      setDiscussions((prev) =>
        prev.map((d) =>
          d._id === parentId ? { ...d, replies: [...(d.replies || []), res.data.discussion] } : d
        )
      );
      setReplyTarget(null);
      setReplyContent('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (discussionId, parentId = null) => {
    if (!isAuthenticated) return;
    const res = await problemApi.toggleUpvote(discussionId);
    setDiscussions((prev) =>
      prev.map((d) => {
        if (!parentId && d._id === discussionId) {
          return { ...d, upvotes: res.data.upvotes, hasUpvoted: res.data.hasUpvoted };
        }
        if (parentId && d._id === parentId) {
          return {
            ...d,
            replies: d.replies.map((r) =>
              r._id === discussionId
                ? { ...r, upvotes: res.data.upvotes, hasUpvoted: res.data.hasUpvoted }
                : r
            ),
          };
        }
        return d;
      })
    );
  };

  const handleDelete = async (discussionId, parentId = null) => {
    await problemApi.deleteDiscussion(discussionId);
    if (!parentId) {
      setDiscussions((prev) => prev.filter((d) => d._id !== discussionId));
    } else {
      setDiscussions((prev) =>
        prev.map((d) =>
          d._id === parentId ? { ...d, replies: d.replies.filter((r) => r._id !== discussionId) } : d
        )
      );
    }
  };

  if (loading) return <Spinner label="Loading discussions..." />;

  return (
    <div className="space-y-6">
      {isAuthenticated ? (
        <form
          onSubmit={handleCreatePost}
          className="rounded-lg border border-border-subtle bg-surface p-4 space-y-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Discussion title (optional)"
            className="cf-input text-xs"
          />
          <textarea
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share an approach, ask a question, or explain complexity..."
            className="cf-input text-xs"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post Discussion'}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-lg border border-border-subtle bg-surface p-4 text-xs text-content-secondary">
          <Link to="/login" className="text-emerald-500 font-medium">
            Sign in
          </Link>{' '}
          to join the discussion or upvote posts.
        </div>
      )}

      {discussions.length === 0 ? (
        <p className="py-6 text-center text-xs text-content-muted">
          No discussions yet. Be the first to share an insight!
        </p>
      ) : (
        <div className="space-y-4">
          {discussions.map((thread) => {
            const canDelete =
              user && (user.role === 'admin' || user.id === thread.userId?._id);
            return (
              <div
                key={thread._id}
                className="rounded-lg border border-border-subtle bg-surface p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {thread.title && (
                      <h3 className="text-sm font-semibold text-content-primary">{thread.title}</h3>
                    )}
                    <div className="flex items-center gap-2 text-xs text-content-muted">
                      <Link
                        to={`/u/${thread.userId?.username}`}
                        className="font-mono text-emerald-500 hover:underline"
                      >
                        {thread.userId?.username}
                      </Link>
                      <span>•</span>
                      <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(thread._id)}
                      aria-label="Delete discussion"
                      className="text-content-muted hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <p className="whitespace-pre-wrap text-xs leading-relaxed text-content-secondary">
                  {thread.content}
                </p>

                <div className="flex items-center gap-4 text-xs text-content-muted">
                  <button
                    type="button"
                    onClick={() => handleUpvote(thread._id)}
                    className={`inline-flex items-center gap-1 transition-colors ${
                      thread.hasUpvoted ? 'text-emerald-500' : 'hover:text-content-primary'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{thread.upvotes}</span>
                  </button>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() =>
                        setReplyTarget(replyTarget === thread._id ? null : thread._id)
                      }
                      className="inline-flex items-center gap-1 hover:text-content-primary"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Reply</span>
                    </button>
                  )}
                </div>

                {replyTarget === thread._id && (
                  <form
                    onSubmit={(e) => handleReply(e, thread._id)}
                    className="mt-2 flex gap-2 border-t border-border-subtle pt-3"
                  >
                    <input
                      type="text"
                      required
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Write a reply..."
                      className="cf-input py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Reply
                    </button>
                  </form>
                )}

                {thread.replies?.length > 0 && (
                  <div className="ml-4 space-y-2 border-l border-border-subtle pl-3 pt-1">
                    {thread.replies.map((reply) => (
                      <div key={reply._id} className="text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-emerald-500">
                            {reply.userId?.username}
                          </span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleUpvote(reply._id, thread._id)}
                              className={`inline-flex items-center gap-1 ${
                                reply.hasUpvoted ? 'text-emerald-500' : 'text-content-muted'
                              }`}
                            >
                              <ThumbsUp className="h-3 w-3" />
                              <span>{reply.upvotes}</span>
                            </button>
                            {user && (user.role === 'admin' || user.id === reply.userId?._id) && (
                              <button
                                type="button"
                                onClick={() => handleDelete(reply._id, thread._id)}
                                className="text-content-muted hover:text-rose-400"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-content-secondary">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
