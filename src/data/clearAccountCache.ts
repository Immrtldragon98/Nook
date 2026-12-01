import * as SQLite from 'expo-sqlite';
import { clearLocalAccountData, migrateDatabase } from '../database';
export async function clearAccountCache(id: string) {
  const db = await SQLite.openDatabaseAsync(`nook-${id}.db`);
  try {
    await migrateDatabase(db);
    await clearLocalAccountData(db);
  } finally {
    await db.closeAsync();
  }
}
