// lib/notes.ts
import { getDatabase } from "./database";
import { deleteAudioFile } from "./audio";

export type Note = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
  tags: string[];
  hasAudio: boolean;
  hasImage: boolean;
  hasFile: boolean;
  synced: boolean;
  audioUri: string | null;
  imageUri: string | null;
  fileUri: string | null;
  fileName: string | null;
};

type NoteRow = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
  tags: string;
  hasAudio: number;
  hasImage: number;
  hasFile: number;
  synced: number;
  audioUri: string | null;
  imageUri: string | null;
  fileUri: string | null;
  fileName: string | null;
};

function rowToNote(row: NoteRow): Note {
  let tags: string[] = [];

  try {
    tags = JSON.parse(row.tags);
  } catch {
    tags = [];
  }

  return {
    id: row.id,
    title: row.title,
    body: row.body,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    tags,
    hasAudio: row.hasAudio === 1,
    hasImage: row.hasImage === 1,
    hasFile: row.hasFile === 1,
    synced: row.synced === 1,
    audioUri: row.audioUri ?? null,
    imageUri: row.imageUri ?? null,
    fileUri: row.fileUri ?? null,
    fileName: row.fileName ?? null,
  };
}

export async function getAllNotes(): Promise<Note[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<NoteRow>(
    `SELECT * FROM notes ORDER BY createdAt DESC;`
  );

  return rows.map(rowToNote);
}

export async function getNoteById(
  id: string
): Promise<Note | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<NoteRow>(
    `SELECT * FROM notes WHERE id = ?;`,
    id
  );

  return row ? rowToNote(row) : null;
}

export async function createNote(input: {
  title: string;
  body: string;
  tags: string[];
  audioUri?: string | null;
  imageUri?: string | null;
  fileUri?: string | null;
  fileName?: string | null;
}): Promise<string> {
  const db = await getDatabase();

  const id = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;

  const now = Date.now();

  const audioUri = input.audioUri ?? null;
  const imageUri = input.imageUri ?? null;
  const fileUri = input.fileUri ?? null;
  const fileName = input.fileName ?? null;

  await db.runAsync(
    `INSERT INTO notes
      (
        id,
        title,
        body,
        createdAt,
        updatedAt,
        tags,
        hasAudio,
        hasImage,
        hasFile,
        synced,
        audioUri,
        imageUri,
        fileUri,
        fileName
      )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    id,
    input.title.trim(),
    input.body.trim(),
    now,
    now,
    JSON.stringify(input.tags),
    audioUri ? 1 : 0,
    imageUri ? 1 : 0,
    fileUri ? 1 : 0,
    0,
    audioUri,
    imageUri,
    fileUri,
    fileName
  );

  return id;
}

export async function updateNote(
  id: string,
  input: {
    title: string;
    body: string;
    tags: string[];
    audioUri?: string | null;
    imageUri?: string | null;
    fileUri?: string | null;
    fileName?: string | null;
  }
): Promise<void> {
  const db = await getDatabase();

  const existing = await getNoteById(id);

  if (!existing) {
    throw new Error("Note not found");
  }

  const audioUri =
    input.audioUri !== undefined
      ? input.audioUri
      : existing.audioUri;

  const imageUri =
    input.imageUri !== undefined
      ? input.imageUri
      : existing.imageUri;

  const fileUri =
    input.fileUri !== undefined
      ? input.fileUri
      : existing.fileUri;

  const fileName =
    input.fileName !== undefined
      ? input.fileName
      : existing.fileName;

  await db.runAsync(
    `UPDATE notes
     SET
       title = ?,
       body = ?,
       updatedAt = ?,
       tags = ?,
       hasAudio = ?,
       audioUri = ?,
       hasImage = ?,
       imageUri = ?,
       hasFile = ?,
       fileUri = ?,
       fileName = ?
     WHERE id = ?;`,
    input.title.trim(),
    input.body.trim(),
    Date.now(),
    JSON.stringify(input.tags),
    audioUri ? 1 : 0,
    audioUri,
    imageUri ? 1 : 0,
    imageUri,
    fileUri ? 1 : 0,
    fileUri,
    fileName,
    id
  );

  if (
    input.audioUri !== undefined &&
    input.audioUri !== existing.audioUri &&
    existing.audioUri
  ) {
    deleteAudioFile(existing.audioUri);
  }
}

export async function removeNoteAudio(
  id: string
): Promise<void> {
  const db = await getDatabase();

  const existing = await getNoteById(id);

  if (!existing) {
    throw new Error("Note not found");
  }

  await db.runAsync(
    `UPDATE notes
     SET
       hasAudio = 0,
       audioUri = NULL,
       updatedAt = ?
     WHERE id = ?;`,
    Date.now(),
    id
  );

  if (existing.audioUri) {
    deleteAudioFile(existing.audioUri);
  }
}

export async function removeNoteImage(
  id: string
): Promise<void> {
  const db = await getDatabase();

  const existing = await getNoteById(id);

  if (!existing) {
    throw new Error("Note not found");
  }

  await db.runAsync(
    `UPDATE notes
     SET
       hasImage = 0,
       imageUri = NULL,
       updatedAt = ?
     WHERE id = ?;`,
    Date.now(),
    id
  );
}

export async function removeNoteFile(
  id: string
): Promise<void> {
  const db = await getDatabase();

  const existing = await getNoteById(id);

  if (!existing) {
    throw new Error("Note not found");
  }

  await db.runAsync(
    `UPDATE notes
     SET
       hasFile = 0,
       fileUri = NULL,
       fileName = NULL,
       updatedAt = ?
     WHERE id = ?;`,
    Date.now(),
    id
  );
}

export async function deleteNote(
  id: string
): Promise<void> {
  const db = await getDatabase();

  const existing = await getNoteById(id);

  await db.runAsync(
    `DELETE FROM notes WHERE id = ?;`,
    id
  );

  if (existing?.audioUri) {
    deleteAudioFile(existing.audioUri);
  }
}