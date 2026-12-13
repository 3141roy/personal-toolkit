import { existsSync, mkdirSync, createWriteStream, renameSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';

const MODELS = {
  'u2netp.onnx':
    'https://huggingface.co/skillsafe-ai/u2netp/resolve/33f0c8b5c2429bcf0cfd62bbf48669eeec80c2a2/u2netp.onnx',
  'modnet_fp16.onnx':
    'https://huggingface.co/Xenova/modnet/resolve/fa2fa546052fba4c08921230a26cc69a333fca12/onnx/model_fp16.onnx',
};
const MODEL_DIR = 'public/models';

mkdirSync(MODEL_DIR, { recursive: true });

for (const [name, url] of Object.entries(MODELS)) {
  const modelPath = `${MODEL_DIR}/${name}`;
  if (existsSync(modelPath)) {
    console.log(`fetch-models: ${name} already present, skipping download`);
    continue;
  }
  console.log(`fetch-models: downloading ${name}`);
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`fetch-models: failed to download ${name} (status ${response.status})`);
  }
  const tmpPath = `${modelPath}.tmp`;
  await pipeline(Readable.fromWeb(response.body), createWriteStream(tmpPath));
  renameSync(tmpPath, modelPath);
}
