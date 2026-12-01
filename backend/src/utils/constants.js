const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
  CONTEST_MANAGER: 'contest_manager',
};

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const PROBLEM_CATEGORIES = [
  'Arrays',
  'Strings',
  'Hash Maps',
  'Two Pointers',
  'Sliding Window',
  'Prefix Sum',
  'Binary Search',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Intervals',
  'Trees',
  'Graphs',
  'Heaps',
  'Recursion',
  'Backtracking',
  'Dynamic Programming',
  'Greedy',
  'Bit Manipulation',
  'Math',
  'Matrix',
  'Sorting',
  'Design',
];

const LANGUAGES = {
  PYTHON: 'python',
  JAVASCRIPT: 'javascript',
  JAVA: 'java',
  CPP: 'cpp17',
};

const SUPPORTED_LANGUAGES = Object.values(LANGUAGES);

const VERDICTS = [
  'Pending',
  'Running',
  'Accepted',
  'Wrong Answer',
  'Time Limit Exceeded',
  'Memory Limit Exceeded',
  'Output Limit Exceeded',
  'Runtime Error',
  'Compilation Error',
  'Internal Error',
];

const CONTEST_STATUSES = ['upcoming', 'live', 'completed'];

const NOTIFICATION_TYPES = ['system', 'contest', 'submission', 'role', 'discussion'];

const PROBLEM_POINTS = {
  Easy: 10,
  Medium: 25,
  Hard: 50,
};

module.exports = {
  ROLES,
  DIFFICULTIES,
  PROBLEM_CATEGORIES,
  LANGUAGES,
  SUPPORTED_LANGUAGES,
  VERDICTS,
  CONTEST_STATUSES,
  NOTIFICATION_TYPES,
  PROBLEM_POINTS,
};
