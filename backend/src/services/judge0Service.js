const { env } = require('../config/env');
const { LANGUAGES } = require('../utils/constants');

const JUDGE0_LANGUAGE_IDS = {
  [LANGUAGES.PYTHON]: 71, // Python 3.8.1
  [LANGUAGES.JAVASCRIPT]: 63, // JavaScript (Node.js 12.14.0)
  [LANGUAGES.JAVA]: 62, // Java (OpenJDK 13.0.1)
  [LANGUAGES.CPP]: 54, // C++ (GCC 9.2.0 / C++17)
};

function encodeBase64(str = '') {
  return Buffer.from(String(str), 'utf8').toString('base64');
}

function decodeBase64(b64) {
  if (!b64) return '';
  return Buffer.from(b64, 'base64').toString('utf8');
}

function buildHeaders() {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (env.judge0ApiKey) {
    if (env.judge0ApiHost && env.judge0ApiHost.includes('rapidapi')) {
      headers['X-RapidAPI-Key'] = env.judge0ApiKey;
      headers['X-RapidAPI-Host'] = env.judge0ApiHost;
    } else {
      headers['X-Auth-Token'] = env.judge0ApiKey;
    }
  }
  return headers;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function mapJudge0Status(statusId) {
  if (statusId === 3) return 'Accepted';
  if (statusId === 4) return 'Wrong Answer';
  if (statusId === 5) return 'Time Limit Exceeded';
  if (statusId === 6) return 'Compilation Error';
  if (statusId >= 7 && statusId <= 12) return 'Runtime Error';
  return 'Internal Error';
}

async function submitAndPoll({
  sourceCode,
  language,
  stdin = '',
  cpuTimeLimit = 2,
  memoryLimit = 256000,
}) {
  const languageId = JUDGE0_LANGUAGE_IDS[language];
  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const baseUrl = env.judge0ApiUrl.replace(/\/+$/, '');
  const headers = buildHeaders();

  const createPayload = {
    source_code: encodeBase64(sourceCode),
    language_id: languageId,
    stdin: encodeBase64(stdin),
    cpu_time_limit: cpuTimeLimit,
    memory_limit: memoryLimit,
  };

  let token;
  try {
    const createRes = await fetch(`${baseUrl}/submissions?base64_encoded=true&wait=false`, {
      method: 'POST',
      headers,
      body: JSON.stringify(createPayload),
      signal: AbortSignal.timeout(15000),
    });

    if (!createRes.ok) {
      const errText = await createRes.text().catch(() => '');
      return {
        status: 'Internal Error',
        stdout: '',
        stderr: '',
        compileOutput: '',
        timeMs: 0,
        memoryKb: 0,
        errorMessage: `Judge0 submission failed (${createRes.status}): ${errText.slice(0, 200)}`,
      };
    }

    const created = await createRes.json();
    token = created.token;
    if (!token) {
      return {
        status: 'Internal Error',
        stdout: '',
        stderr: '',
        compileOutput: '',
        timeMs: 0,
        memoryKb: 0,
        errorMessage: 'Judge0 did not return an execution token.',
      };
    }
  } catch (err) {
    return {
      status: 'Internal Error',
      stdout: '',
      stderr: '',
      compileOutput: '',
      timeMs: 0,
      memoryKb: 0,
      errorMessage: `Judge0 unreachable: ${err.message}`,
    };
  }

  for (let attempt = 0; attempt < env.judge0MaxPollAttempts; attempt += 1) {
    await sleep(env.judge0PollIntervalMs);
    try {
      const pollRes = await fetch(
        `${baseUrl}/submissions/${token}?base64_encoded=true&fields=stdout,stderr,status,time,memory,compile_output,message`,
        {
          method: 'GET',
          headers,
          signal: AbortSignal.timeout(15000),
        }
      );

      if (!pollRes.ok) {
        continue;
      }

      const result = await pollRes.json();
      const statusId = result?.status?.id;

      // 1 = In Queue, 2 = Processing
      if (statusId === 1 || statusId === 2) {
        continue;
      }

      return {
        status: mapJudge0Status(statusId),
        stdout: decodeBase64(result.stdout),
        stderr: decodeBase64(result.stderr),
        compileOutput: decodeBase64(result.compile_output),
        timeMs: result.time ? Math.round(parseFloat(result.time) * 1000) : 0,
        memoryKb: result.memory || 0,
        errorMessage: decodeBase64(result.message) || result?.status?.description || '',
      };
    } catch (err) {
      if (attempt === env.judge0MaxPollAttempts - 1) {
        return {
          status: 'Internal Error',
          stdout: '',
          stderr: '',
          compileOutput: '',
          timeMs: 0,
          memoryKb: 0,
          errorMessage: `Judge0 polling timed out: ${err.message}`,
        };
      }
    }
  }

  return {
    status: 'Time Limit Exceeded',
    stdout: '',
    stderr: '',
    compileOutput: '',
    timeMs: cpuTimeLimit * 1000,
    memoryKb: 0,
    errorMessage: 'Execution polling exceeded maximum wait attempts.',
  };
}

module.exports = {
  JUDGE0_LANGUAGE_IDS,
  submitAndPoll,
};
