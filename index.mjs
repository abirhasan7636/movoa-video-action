import { appendFileSync } from 'node:fs';

const ENDPOINT = 'https://movoa.ai/api/mcp';

function getInput(name, fallback = '') {
  const key = `INPUT_${name.replace(/ /g, '_').toUpperCase()}`;
  return (process.env[key] ?? fallback).trim();
}

function setOutput(name, value) {
  const out = process.env.GITHUB_OUTPUT;
  const str = String(value ?? '');
  if (out) appendFileSync(out, `${name}<<EOF\n${str}\nEOF\n`);
  console.log(`${name}=${str}`);
}

async function callMcp(apiKey, toolName, args) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name: toolName, arguments: args },
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Movoa MCP HTTP ${res.status}: ${text.slice(0, 300)}`);
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    const line = text.split('\n').find((l) => l.startsWith('data: '));
    data = line ? JSON.parse(line.slice(6)) : { raw: text };
  }
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error));
  const contentText = data?.result?.content?.find((c) => c.type === 'text')?.text || '';
  try { return JSON.parse(contentText); } catch { return { text: contentText, raw: data.result }; }
}

async function run() {
  const apiKey = getInput('api-key');
  const prompt = getInput('prompt');
  if (!apiKey) throw new Error('Missing required input: api-key');
  if (!prompt) throw new Error('Missing required input: prompt');

  const args = {
    prompt,
    model: getInput('model', 'minimax-h3'),
    duration: Number(getInput('duration', '5')) || 5,
    resolution: getInput('resolution', '480p'),
    aspect_ratio: getInput('aspect-ratio', '16:9'),
  };
  const imageUrl = getInput('image-url');
  if (imageUrl) args.image_url = imageUrl;

  const submitted = await callMcp(apiKey, 'generate_video', args);
  const runId = submitted.run_id || submitted.id || '';
  setOutput('run-id', runId);

  const shouldPoll = getInput('poll', 'true').toLowerCase() !== 'false';
  if (!shouldPoll || !runId) {
    setOutput('status', submitted.status || 'submitted');
    setOutput('video-url', submitted.video_url || '');
    return;
  }

  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 15000));
    const st = await callMcp(apiKey, 'check_status', { run_id: runId });
    const status = String(st.status || 'running').toLowerCase();
    if (status === 'completed' || status === 'succeeded' || st.video_url) {
      setOutput('status', status);
      setOutput('video-url', st.video_url || st.url || '');
      return;
    }
    if (status === 'failed' || status === 'error') {
      throw new Error(`Movoa render failed: ${JSON.stringify(st).slice(0, 300)}`);
    }
  }
  setOutput('status', 'timeout');
}

run().catch((err) => {
  console.error(`::error::${err.message}`);
  process.exit(1);
});
