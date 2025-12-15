const Sequencer = require('@jest/test-sequencer').default;

class CustomSequencer extends Sequencer {
  sort(tests) {
    const copyTests = Array.from(tests);
    // Run auth first, then others
    return copyTests.sort((testA, testB) => {
      if (testA.path.includes('auth')) return -1;
      if (testB.path.includes('auth')) return 1;
      if (testA.path.includes('store')) return -1;
      if (testB.path.includes('store')) return 1;
      if (testA.path.includes('zone')) return -1;
      if (testB.path.includes('zone')) return 1;
      return 0;
    });
  }
}

module.exports = CustomSequencer;
