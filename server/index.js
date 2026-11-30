import { createApp } from './app.js';
import { llmConfig } from './llm.js';

const port = Number(process.env.PORT) || 3000;
const server = createApp().listen(port, '0.0.0.0', (error) => {
  // Express passes "port already in use" here: say so instead of claiming to be awake.
  if (error) {
    console.error(`Jagruk could not start on port ${port}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Jagruk is awake on http://localhost:${port}`);
  console.log(llmConfig() ? 'Checker: LLM mode' : 'Checker: built-in (AI key not set)');
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
