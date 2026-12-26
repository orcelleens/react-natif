const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText, filename);
const { emptyCaptions, parseAgentCaption, applyAgentCaption, applySpeechSegment, turnOfEvent, captionTail } = require('../src/lib/captions.ts');

const caption = (speaker, id, seq, text) => ({ type: 'caption', speaker, id, seq, text });

test('reads a caption sent by the teacher service', () => {
  assert.deepEqual(parseAgentCaption(caption('teacher', 2, 7, 'Bonjour')), { speaker: 'teacher', id: 2, seq: 7, text: 'Bonjour', fromAgent: true });
});

test('ignores events that are not captions or are malformed', () => {
  assert.equal(parseAgentCaption({ type: 'push_to_talk', state: 'start', seq: 1 }), null);
  assert.equal(parseAgentCaption({ type: 'caption', speaker: 'robot', id: 1, seq: 1, text: 'x' }), null);
  assert.equal(parseAgentCaption({ type: 'caption', speaker: 'teacher', id: 1, seq: 1, text: '' }), null);
  assert.equal(parseAgentCaption({ type: 'caption', speaker: 'teacher', id: '1', seq: 1, text: 'x' }), null);
  assert.equal(parseAgentCaption(undefined), null);
});

test('a growing teacher caption replaces the previous text', () => {
  let state = applyAgentCaption(emptyCaptions, parseAgentCaption(caption('teacher', 1, 1, 'Hey')));
  state = applyAgentCaption(state, parseAgentCaption(caption('teacher', 1, 2, 'Hey there!')));
  assert.equal(state.teacher.text, 'Hey there!');
  assert.equal(state.learner, null);
});

test('late or repeated updates never go back in time', () => {
  let state = applyAgentCaption(emptyCaptions, parseAgentCaption(caption('teacher', 2, 5, 'newer')));
  state = applyAgentCaption(state, parseAgentCaption(caption('teacher', 2, 4, 'older')));
  state = applyAgentCaption(state, parseAgentCaption(caption('teacher', 1, 9, 'previous sentence')));
  assert.equal(state.teacher.text, 'newer');
});

test('a new teacher sentence replaces the old one', () => {
  let state = applyAgentCaption(emptyCaptions, parseAgentCaption(caption('teacher', 1, 1, 'First')));
  state = applyAgentCaption(state, parseAgentCaption(caption('teacher', 2, 2, 'Second')));
  assert.equal(state.teacher.text, 'Second');
});

test('speech segments build up the learner caption while they speak', () => {
  let state = applySpeechSegment(emptyCaptions, 1, 'Je voudrais un café');
  state = applySpeechSegment(state, 1, "s'il vous plaît");
  assert.equal(state.learner.text, "Je voudrais un café s'il vous plaît");
  assert.equal(state.learner.fromAgent, false);
});

test('the teacher service transcript replaces the live segments of that turn', () => {
  let state = applySpeechSegment(emptyCaptions, 1, 'je voudrais un cafe');
  state = applyAgentCaption(state, parseAgentCaption(caption('learner', 1, 3, 'Je voudrais un café.')));
  assert.equal(state.learner.text, 'Je voudrais un café.');
  assert.equal(state.learner.fromAgent, true);
});

test('a late segment cannot overwrite the final text of its turn', () => {
  let state = applyAgentCaption(emptyCaptions, parseAgentCaption(caption('learner', 1, 3, 'Je voudrais un café.')));
  state = applySpeechSegment(state, 1, 'late segment');
  assert.equal(state.learner.text, 'Je voudrais un café.');
});

test('a new turn starts a new learner caption', () => {
  let state = applyAgentCaption(emptyCaptions, parseAgentCaption(caption('learner', 1, 3, 'Premier tour')));
  state = applySpeechSegment(state, 2, 'Deuxième tour');
  assert.equal(state.learner.text, 'Deuxième tour');
  assert.equal(state.learner.id, 2);
});

test('segments before the first press, or blank ones, are ignored', () => {
  assert.equal(applySpeechSegment(emptyCaptions, 0, 'noise'), emptyCaptions);
  assert.equal(applySpeechSegment(emptyCaptions, 1, '   '), emptyCaptions);
});

test('turns are counted the way the teacher service counts them', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(turnOfEvent), [1, 1, 2, 2, 3]);
});

test('a long caption shows its most recent words', () => {
  const text = 'one two three four five six seven eight nine ten';
  assert.equal(captionTail(text, 100), text);
  assert.equal(captionTail(text, 20), '… seven eight nine ten');
  assert.equal(captionTail('abcdefghijklmnopqrstuvwxyz', 10), '… qrstuvwxyz');
});
