'use strict';
// Behavioral coverage for a real color mismatch found during a
// visual-formatting review of the remaining non-token rgba() literals:
// .care-type-tag.strengthen and .care-type-tag.mobility showed colored text
// via the real --plate-yellow/--plate-green tokens, but their own
// background tint was a different, unlinked custom literal that didn't
// match (rgba(224,163,80,…) for strengthen vs. --plate-yellow-rgb
// 245,197,24; rgba(126,211,140,…) for mobility vs. --plate-green-rgb
// 50,215,75).
//
// The third sibling, .care-type-tag.stretch, proves the intended pattern:
// its background and text are the exact same custom color (79,195,247 /
// #4FC3F7) — background = own-color-at-15%-alpha, text = own-color-at-full.
// .strengthen/.mobility broke that pattern by pulling text from a shared
// token while keeping an unrelated literal background. Unlike
// test-progress-badge-rpe-teal.js's finding (comment-confirmed, fixed
// directly), this one was inferential — asked the user directly, who
// confirmed background should match text, same as .stretch.
const { readIndexSource, makeRunner } = require('./testHelpers.js');

const src = readIndexSource();
const { test, run } = makeRunner('test-care-type-tag-colors.js');

test('sabotage-relevant: the old unlinked literal backgrounds (224,163,80 / 126,211,140) are completely gone from the file', (assert)=>{
  assert.doesNotMatch(src, /224,163,80/, 'the old off-token strengthen literal must not remain anywhere');
  assert.doesNotMatch(src, /126,211,140/, 'the old off-token mobility literal must not remain anywhere');
});

// 2026-11-29 (v3.691, UX-49): the tinted pills went: the tags are one plain
// --text-2 label, so the colour pairs these two tests guarded no longer exist
// (test-care-learn-ink.js covers the new rule).
test('UX-49: no type tag carries its own colour or tint; one plain rule', (assert)=>{
  assert.doesNotMatch(src, /\.care-type-tag\.(stretch|strengthen|mobility)\{/, 'no per-type rule');
  assert.doesNotMatch(src, /79,195,247|#4FC3F7;\}\s*\n\s*\.care-type-tag/, 'the 2.0 cyan pair is gone from the tags');
  assert.match(src, /\.care-type-tag\{font-size:12px; font-weight:500; color:var\(--text-2\); flex:0 0 auto;\}/);
});

run();
