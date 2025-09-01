// Compact test harness: runs the lambda scanner in DRY_RUN and asserts all plan tasks report PASS.
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const repoRoot = path.resolve(__dirname, '..');
// search candidate locations for the plan (match anax_lambda_runner.js strategy)
const planCandidates = [
  path.join(__dirname, '.vscode', 'TASKS', 'workflow', 'analiz-butonu', 'analiz-butonu.json'),
  path.join(process.cwd(), 'scripts', '.vscode', 'TASKS', 'workflow', 'analiz-butonu', 'analiz-butonu.json'),
  path.join(process.cwd(), '.vscode', 'TASKS', 'workflow', 'analiz-butonu', 'analiz-butonu.json'),
];
let planPath = null;
for (const c of planCandidates) if (fs.existsSync(c)) { planPath = c; break; }

// lambda runner lives in scripts
const lambdaRunner = path.join(__dirname, 'anax_lambda_runner.js');

function readPlanTasks() {
  if (!fs.existsSync(planPath)) throw new Error('Plan not found: ' + planPath);
  const txt = fs.readFileSync(planPath, 'utf8');
  const plan = JSON.parse(txt);
  if (!Array.isArray(plan.tasks)) throw new Error('plan.tasks missing or not an array');
  return plan.tasks.length;
}

function runLambdaRunner() {
  const env = Object.assign({}, process.env, { ANAX_DRY_RUN: '1', ANAX_AUTO_YES: '1' });
  const res = spawnSync(process.execPath, [lambdaRunner], { env, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  return res;
}

(function main() {
  console.log('run_anax_tests: starting');
  let expected;
  try {
    expected = readPlanTasks();
  } catch (err) {
    console.error('Failed to read plan:', err && err.message);
    process.exit(2);
  }
  console.log('Expected task count:', expected);

  const res = runLambdaRunner();
  if (res.error) {
    console.error('Failed to run lambda runner:', res.error);
    process.exit(3);
  }

  const out = String(res.stdout || '') + '\n' + String(res.stderr || '');
  // Count per-task PASS markers produced by the runner
  const passMatches = out.match(/TASK RESULT:\s*PASS/g) || [];
  const passCount = passMatches.length;
  console.log('Observed PASS count:', passCount);

  if (res.status !== 0) {
    console.error('Lambda runner exited with non-zero status', res.status);
    console.error('stdout/stderr:\n', out);
    process.exit(4);
  }

  if (passCount !== expected) {
    console.error('TEST_FAIL: expected', expected, 'PASS but observed', passCount);
    // Show a short diff: lines with TASK RESULT
    const lines = out.split(/\r?\n/).filter(l => /TASK RESULT:/.test(l) || /TASK:/i.test(l) || /TRY STRATEGY:/i.test(l));
    console.error(lines.join('\n'));
    process.exit(5);
  }

  console.log('TEST_PASS: all', expected, 'tasks reported PASS in DRY_RUN');
  process.exit(0);
})();
