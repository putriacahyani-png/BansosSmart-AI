import { createDatabase } from './db.js';
import { seedDatabase } from './seed.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT || 3001);
const db = createDatabase();
seedDatabase(db);

const app = createApp(db);
app.listen(PORT, () => {
  console.log(`BansosSmart AI server berjalan pada http://localhost:${PORT}`);
});
