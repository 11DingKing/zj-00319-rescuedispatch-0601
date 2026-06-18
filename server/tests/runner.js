const fs = require('fs');
const path = require('path');

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  bold: '\x1b[1m'
};

function colorize(text, color) {
  return `${COLORS[color]}${text}${COLORS.reset}`;
}

class TestRunner {
  constructor() {
    this.suites = [];
    this.currentSuite = null;
    this.beforeEachFns = [];
    this.afterEachFns = [];
    this.results = { passed: 0, failed: 0, total: 0, errors: [] };
  }

  describe(name, fn) {
    this.currentSuite = { name, tests: [], beforeEach: [], afterEach: [] };
    this.suites.push(this.currentSuite);
    const prevBeforeEach = this.beforeEachFns;
    const prevAfterEach = this.afterEachFns;
    this.beforeEachFns = [...this.beforeEachFns];
    this.afterEachFns = [...this.afterEachFns];
    fn();
    this.beforeEachFns = prevBeforeEach;
    this.afterEachFns = prevAfterEach;
    this.currentSuite = null;
  }

  beforeEach(fn) {
    if (this.currentSuite) {
      this.currentSuite.beforeEach.push(fn);
    }
    this.beforeEachFns.push(fn);
  }

  afterEach(fn) {
    if (this.currentSuite) {
      this.currentSuite.afterEach.push(fn);
    }
    this.afterEachFns.push(fn);
  }

  it(name, fn) {
    if (!this.currentSuite) {
      throw new Error('it() must be called inside describe()');
    }
    this.currentSuite.tests.push({ name, fn });
  }

  async run() {
    console.log(colorize('\n╔══════════════════════════════════════════════════╗', 'cyan'));
    console.log(colorize('║       救援调度系统自动化测试套件               ║', 'cyan'));
    console.log(colorize('╚══════════════════════════════════════════════════╝\n', 'cyan'));

    for (const suite of this.suites) {
      console.log(colorize(`\n▶ ${suite.name}`, 'bold'));
      console.log(colorize('  ' + '─'.repeat(50), 'gray'));

      for (const test of suite.tests) {
        this.results.total++;
        const allBeforeEach = [...(suite.beforeEach || [])];
        const allAfterEach = [...(suite.afterEach || [])].reverse();

        try {
          for (const be of allBeforeEach) await be();
          await test.fn();
          this.results.passed++;
          console.log(colorize(`  ✓ ${test.name}`, 'green'));
        } catch (err) {
          this.results.failed++;
          this.results.errors.push({
            suite: suite.name,
            test: test.name,
            error: err
          });
          console.log(colorize(`  ✗ ${test.name}`, 'red'));
          console.log(colorize(`    ${err.message}`, 'red'));
        } finally {
          try {
            for (const ae of allAfterEach) await ae();
          } catch (cleanupErr) {
            console.log(colorize(`    [清理失败] ${cleanupErr.message}`, 'yellow'));
          }
        }
      }
    }

    this.printSummary();
    return this.results.failed === 0;
  }

  printSummary() {
    console.log(colorize('\n' + '═'.repeat(55), 'gray'));
    console.log(colorize(`\n  总计: ${this.results.total} 个测试`, 'bold'));
    console.log(colorize(`  通过: ${this.results.passed}`, 'green'));
    console.log(colorize(`  失败: ${this.results.failed}`, this.results.failed > 0 ? 'red' : 'green'));

    if (this.results.errors.length > 0) {
      console.log(colorize('\n  失败详情:', 'red'));
      for (const e of this.results.errors) {
        console.log(colorize(`\n    [${e.suite}] ${e.test}`, 'yellow'));
        console.log(colorize(`    ${e.error.stack || e.error.message}`, 'gray'));
      }
    }

    const passed = this.results.failed === 0;
    console.log(colorize(
      `\n  ${passed ? '✅ 全部测试通过！' : '❌ 存在测试失败'}`,
      passed ? 'green' : 'red'
    ));
    console.log('');
  }
}

const runner = new TestRunner();

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`);
      }
    },
    toEqual(expected) {
      const aStr = JSON.stringify(actual);
      const eStr = JSON.stringify(expected);
      if (aStr !== eStr) {
        throw new Error(`期望 ${eStr}，实际 ${aStr}`);
      }
    },
    toBeTruthy() {
      if (!actual) {
        throw new Error(`期望为真值，实际 ${JSON.stringify(actual)}`);
      }
    },
    toBeFalsy() {
      if (actual) {
        throw new Error(`期望为假值，实际 ${JSON.stringify(actual)}`);
      }
    },
    toBeGreaterThan(expected) {
      if (!(actual > expected)) {
        throw new Error(`期望大于 ${expected}，实际 ${actual}`);
      }
    },
    toBeGreaterThanOrEqual(expected) {
      if (!(actual >= expected)) {
        throw new Error(`期望大于等于 ${expected}，实际 ${actual}`);
      }
    },
    toBeLessThan(expected) {
      if (!(actual < expected)) {
        throw new Error(`期望小于 ${expected}，实际 ${actual}`);
      }
    },
    toContain(item) {
      if (!Array.isArray(actual) || !actual.includes(item)) {
        throw new Error(`期望数组包含 ${JSON.stringify(item)}，实际 ${JSON.stringify(actual)}`);
      }
    },
    toHaveLength(n) {
      const len = Array.isArray(actual) || typeof actual === 'string' ? actual.length : 0;
      if (len !== n) {
        throw new Error(`期望长度为 ${n}，实际 ${len}`);
      }
    },
    toMatch(regex) {
      if (!regex.test(String(actual))) {
        throw new Error(`期望匹配 ${regex}，实际 "${actual}"`);
      }
    },
    toHaveProperty(key, value) {
      if (!(key in actual)) {
        throw new Error(`期望对象有属性 ${key}`);
      }
      if (value !== undefined && actual[key] !== value) {
        throw new Error(`期望属性 ${key} = ${JSON.stringify(value)}，实际 ${JSON.stringify(actual[key])}`);
      }
    },
    toBeDefined() {
      if (actual === undefined) {
        throw new Error('期望已定义，实际为 undefined');
      }
    },
    toBeUndefined() {
      if (actual !== undefined) {
        throw new Error(`期望 undefined，实际 ${JSON.stringify(actual)}`);
      }
    },
    arrayToContainObject(obj) {
      if (!Array.isArray(actual)) {
        throw new Error('期望是数组');
      }
      const found = actual.some(item => {
        for (const k in obj) {
          if (item[k] !== obj[k]) return false;
        }
        return true;
      });
      if (!found) {
        throw new Error(`期望数组包含对象 ${JSON.stringify(obj)}`);
      }
    }
  };
}

module.exports = {
  describe: runner.describe.bind(runner),
  it: runner.it.bind(runner),
  beforeEach: runner.beforeEach.bind(runner),
  afterEach: runner.afterEach.bind(runner),
  expect,
  runTests: () => runner.run()
};
