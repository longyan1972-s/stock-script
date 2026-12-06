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
