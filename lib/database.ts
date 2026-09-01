// lib/database.ts
import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "journal.db";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

      await db.execAsync(`
        PRAGMA journal_mode = WAL;

        CREATE TABLE IF NOT EXISTS notes (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          createdAt INTEGER NOT NULL,
          updatedAt INTEGER NOT NULL,
          tags TEXT NOT NULL DEFAULT '[]',
          hasAudio INTEGER NOT NULL DEFAULT 0,
          hasImage INTEGER NOT NULL DEFAULT 0,
          hasFile INTEGER NOT NULL DEFAULT 0,
          synced INTEGER NOT NULL DEFAULT 0
        );
      `);

      const columns = await db.getAllAsync<{ name: string }>(
        `PRAGMA table_info(notes);`
      );

      // Audio migration
      const hasAudioUriColumn = columns.some(
        (col) => col.name === "audioUri"
      );

      if (!hasAudioUriColumn) {
        await db.execAsync(
          `ALTER TABLE notes ADD COLUMN audioUri TEXT;`
        );
      }

      // Image migration
      const hasImageUriColumn = columns.some(
        (col) => col.name === "imageUri"
      );

      if (!hasImageUriColumn) {
        await db.execAsync(
          `ALTER TABLE notes ADD COLUMN imageUri TEXT;`
        );
      }

      // File URI migration
      const hasFileUriColumn = columns.some(
        (col) => col.name === "fileUri"
      );

      if (!hasFileUriColumn) {
        await db.execAsync(
          `ALTER TABLE notes ADD COLUMN fileUri TEXT;`
        );
      }

      // File name migration
      const hasFileNameColumn = columns.some(
        (col) => col.name === "fileName"
      );

      if (!hasFileNameColumn) {
        await db.execAsync(
          `ALTER TABLE notes ADD COLUMN fileName TEXT;`
        );
      }

      return db;
    })();
  }

  return dbPromise;
}