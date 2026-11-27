import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { problemApi } from '../api/problemApi';
import { DEFAULT_TEMPLATES, PROBLEM_CATEGORIES } from '../utils/constants';
import Spinner from '../components/common/Spinner';

export default function ProblemFormPage() {
  const { slug } = useParams();
  const isEdit = Boolean(slug);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [problemId, setProblemId] = useState(null);

  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [tags, setTags] = useState(['Arrays']);
  const [description, setDescription] = useState('');
  const [inputFormat, setInputFormat] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [constraintsText, setConstraintsText] = useState('1 <= n <= 10^5');
  const [editorial, setEditorial] = useState('');
  const [expectedTimeComplexity, setExpectedTimeComplexity] = useState('O(n)');
  const [expectedSpaceComplexity, setExpectedSpaceComplexity] = useState('O(1)');
  const [sampleTestCases, setSampleTestCases] = useState([
    { input: '', expectedOutput: '' },
  ]);
  const [hiddenTestCases, setHiddenTestCases] = useState([
    { input: '', expectedOutput: '' },
  ]);
  const [starterCode, setStarterCode] = useState({ ...DEFAULT_TEMPLATES });

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    async function load() {
      try {
        const res = await problemApi.getProblemBySlug(slug);
        const p = res.data.problem;
        const tcRes = await problemApi.getTestCases(p._id);
        if (cancelled) return;
        setProblemId(p._id);
        setTitle(p.title);
        setDifficulty(p.difficulty);
        setTags(p.tags || []);
        setDescription(p.description);
        setInputFormat(p.inputFormat || '');
        setOutputFormat(p.outputFormat || '');
        setConstraintsText((p.constraints || []).join('\n'));
        setEditorial(p.editorial || '');
        setExpectedTimeComplexity(p.expectedTimeComplexity || '');
        setExpectedSpaceComplexity(p.expectedSpaceComplexity || '');
        setSampleTestCases(
          p.sampleTestCases?.length ? p.sampleTestCases : [{ input: '', expectedOutput: '' }]
        );
        setHiddenTestCases(
          tcRes.data.testCases?.length
            ? tcRes.data.testCases.map((t) => ({ input: t.input, expectedOutput: t.expectedOutput }))
            : [{ input: '', expectedOutput: '' }]
        );
        setStarterCode({ ...DEFAULT_TEMPLATES, ...(p.starterCode || {}) });
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Unable to load problem.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isEdit, slug]);

  const toggleTag = (cat) => {
    setTags((prev) =>
      prev.includes(cat) ? prev.filter((t) => t !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title,
        difficulty,
        tags,
        description,
        inputFormat,
        outputFormat,
        constraints: constraintsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        examples: sampleTestCases.slice(0, 2).map((tc) => ({
          input: tc.input,
          output: tc.expectedOutput,
          explanation: '',
        })),
        expectedTimeComplexity,
        expectedSpaceComplexity,
        editorial,
        starterCode,
        sampleTestCases,
        hiddenTestCases: hiddenTestCases.filter((tc) => tc.input !== '' || tc.expectedOutput !== ''),
      };

      if (isEdit) {
        await problemApi.updateProblem(problemId, payload);
      } else {
        await problemApi.createProblem(payload);
      }
      navigate('/admin');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save problem.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading problem editor..." />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-content-primary">
        {isEdit ? 'Edit Problem' : 'Create New Problem'}
      </h1>
      <p className="mt-1 text-sm text-content-secondary">
        Configure problem statement, sample cases, isolated hidden test cases, and 4-language starter templates.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-content-secondary">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cf-input mt-1"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-content-secondary">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="cf-input mt-1"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-content-secondary">Topics</span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PROBLEM_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleTag(cat)}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  tags.includes(cat)
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                    : 'border-border-subtle bg-surface-secondary text-content-secondary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-content-secondary">Description</label>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="cf-input mt-1"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-content-secondary">Input Format</label>
            <textarea
              rows={2}
              value={inputFormat}
              onChange={(e) => setInputFormat(e.target.value)}
              className="cf-input mt-1"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-content-secondary">Output Format</label>
            <textarea
              rows={2}
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              className="cf-input mt-1"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-content-secondary">
              Constraints (one per line)
            </label>
            <textarea
              rows={3}
              value={constraintsText}
              onChange={(e) => setConstraintsText(e.target.value)}
              className="cf-input mt-1 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-content-secondary">Time Complexity</label>
            <input
              type="text"
              value={expectedTimeComplexity}
              onChange={(e) => setExpectedTimeComplexity(e.target.value)}
              className="cf-input mt-1 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-content-secondary">Space Complexity</label>
            <input
              type="text"
              value={expectedSpaceComplexity}
              onChange={(e) => setExpectedSpaceComplexity(e.target.value)}
              className="cf-input mt-1 font-mono text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-content-secondary">Editorial</label>
          <textarea
            rows={3}
            value={editorial}
            onChange={(e) => setEditorial(e.target.value)}
            className="cf-input mt-1"
          />
        </div>

        {/* Sample Test Cases */}
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-content-primary">Sample Test Cases (Visible)</h2>
            <button
              type="button"
              onClick={() => setSampleTestCases((p) => [...p, { input: '', expectedOutput: '' }])}
              className="inline-flex items-center gap-1 text-xs text-emerald-500"
            >
              <Plus className="h-3.5 w-3.5" /> Add Case
            </button>
          </div>
          {sampleTestCases.map((tc, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-2">
              <textarea
                rows={2}
                required
                placeholder="Input (stdin)"
                value={tc.input}
                onChange={(e) =>
                  setSampleTestCases((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, input: e.target.value } : item))
                  )
                }
                className="cf-input font-mono text-xs"
              />
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  required
                  placeholder="Expected output"
                  value={tc.expectedOutput}
                  onChange={(e) =>
                    setSampleTestCases((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, expectedOutput: e.target.value } : item
                      )
                    )
                  }
                  className="cf-input font-mono text-xs"
                />
                {sampleTestCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSampleTestCases((prev) => prev.filter((_, i) => i !== idx))}
                    className="self-start text-content-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Hidden Test Cases */}
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-content-primary">
              Hidden Test Cases (Isolated Evaluation)
            </h2>
            <button
              type="button"
              onClick={() => setHiddenTestCases((p) => [...p, { input: '', expectedOutput: '' }])}
              className="inline-flex items-center gap-1 text-xs text-emerald-500"
            >
              <Plus className="h-3.5 w-3.5" /> Add Hidden Case
            </button>
          </div>
          {hiddenTestCases.map((tc, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-2">
              <textarea
                rows={2}
                placeholder="Hidden input"
                value={tc.input}
                onChange={(e) =>
                  setHiddenTestCases((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, input: e.target.value } : item))
                  )
                }
                className="cf-input font-mono text-xs"
              />
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  placeholder="Expected output"
                  value={tc.expectedOutput}
                  onChange={(e) =>
                    setHiddenTestCases((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, expectedOutput: e.target.value } : item
                      )
                    )
                  }
                  className="cf-input font-mono text-xs"
                />
                {hiddenTestCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setHiddenTestCases((prev) => prev.filter((_, i) => i !== idx))}
                    className="self-start text-content-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-medium text-content-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Problem' : 'Create Problem'}
          </button>
        </div>
      </form>
    </div>
  );
}
