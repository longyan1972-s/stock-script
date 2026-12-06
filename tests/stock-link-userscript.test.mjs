import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const scriptPath = new URL('../stock-link.user.js', import.meta.url);

test('Doubao prompt relay is isolated from the stock highlighter and never submits a prompt', async () => {
  const source = await readFile(scriptPath, 'utf8');

  assert.match(source, /new ContextualWalker\(document\.body, window\._combinedRegex, applyHighlight\)/);
  assert.match(source, /target\.closest\('\.stock-highlight'\)/);
  assert.match(source, /const AI_LINK_PROMPT_RELAY = 'http:\/\/127\.0\.0\.1:5680\/api\/prompt\/latest';/);
  assert.match(source, /const isDoubaoPage = /);
  assert.match(source, /if \(isDoubaoPage\) \{\s*pollAiLinkPromptRelay\(\);\s*setInterval\(pollAiLinkPromptRelay, 1000\);\s*\}/);
  assert.match(source, /function getDoubaoPromptBox\(\)/);

  const fillFunction = source.match(/function fillDoubaoPrompt\(text\) \{([\s\S]*?)\n    \}/)?.[1];
  assert.ok(fillFunction, 'Doubao prompt filling function should exist');
  assert.match(fillFunction, /box\.(?:value|textContent) = text/);
  assert.doesNotMatch(fillFunction, /\.click\(|KeyboardEvent|key(?:down|up)|Enter|submit/i);
});

test('highlighter starts early but waits for a document body before touching page content', async () => {
  const source = await readFile(scriptPath, 'utf8');

  assert.match(source, /@run-at\s+document-start/);
  assert.match(source, /document\.documentElement\.dataset\.stockLinkBridge/);
  assert.match(source, /if \(document\.body\) \{[\s\S]*startPageHighlighter\(\)/);
  assert.match(source, /document\.addEventListener\('DOMContentLoaded', startPageHighlighter, \{ once: true \}\)/);
});
