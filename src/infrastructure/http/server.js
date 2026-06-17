import { config } from '../config/env.js';
import { buildContainer } from '../../bootstrap/container.js';
import { seedDefaultUser } from '../../bootstrap/seed.js';
import { ensureSchema } from '../persistence/schema.js';
import { createApp } from './app.js';

async function main() {
  // 1. Make sure the database is shaped correctly.
  await ensureSchema();

  // 2. Wire dependencies.
  const container = buildContainer();

  // 3. Seed a default user so login works on first run.
  await seedDefaultUser(container);

  // 4. Build and start the HTTP app.
  const app = createApp(container);
  app.listen(config.port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal startup error:', err);
  process.exit(1);
});
