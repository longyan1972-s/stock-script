import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const scriptPath = new URL('../stock-link.user.js', import.meta.url);

test('non-Doubao stock-link pages keep the stock highlighter isolated from prompt-relay code', async () => {
  const source = await readFile(scriptPath, 'utf8');

  assert.match(source, /new ContextualWalker\(document\.body, window\._combinedRegex, applyHighlight\)/);
  assert.match(source, /target\.closest\('\.stock-highlight'\)/);
  assert.doesNotMatch(source, /AI_LINK_PROMPT_RELAY|pollAiLinkPromptRelay|fillDoubaoPrompt/);
});

test('highlighter starts early but waits for a document body before touching page content', async () => {
  const source = await readFile(scriptPath, 'utf8');

  assert.match(source, /@run-at\s+document-start/);
  assert.match(source, /document\.documentElement\.dataset\.stockLinkBridge/);
  assert.match(source, /if \(document\.body\) \{[\s\S]*startPageHighlighter\(\)/);
  assert.match(source, /document\.addEventListener\('DOMContentLoaded', startPageHighlighter, \{ once: true \}\)/);
});
