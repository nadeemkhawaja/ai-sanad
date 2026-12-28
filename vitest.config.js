import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Claude Code keeps old copies of this project, tests included, in there.
    exclude: [...configDefaults.exclude, '.claude/**'],
    env: {
      // Uploads and topics go to a throwaway folder, never the real one.
      SANAD_STATE_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-test-')),
      // Set but empty, so the values in .env are not used and no test can
      // reach a real model.
      GROQ_API_KEY: '',
      OPENROUTER_API_KEY: '',
      GEMINI_API_KEY: '',
      MISTRAL_API_KEY: '',
      NVIDIA_API_KEY: '',
      LOCAL_LLM_BASE_URL: '',
      LOCAL_LLM_MODEL: '',
    },
  },
});
