import { createReadStream, type ReadStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

// Ids are UUIDs we generate; anything else never reaches the filesystem (no path traversal by construction).
const ID_PATTERN = /^[a-f0-9-]{36}$/;

export type FileStore = {
  put: (id: string, bytes: Uint8Array) => Promise<void>;
  /** Streams the stored bytes, or null when the file is missing on disk. */
  open: (id: string) => Promise<ReadStream | null>;
};

/** Private files (customer designs, payment proofs) under `<dataDir>/private`, never under a publicly served folder. */
export const createFileStore = (dataDir: string): FileStore => {
  const dir = join(resolve(dataDir), 'private');
  const pathOf = (id: string): string => {
    if (!ID_PATTERN.test(id)) throw new Error('invalid file id');
    return join(dir, id);
  };
  return {
    put: async (id, bytes) => {
      await mkdir(dir, { recursive: true });
      await writeFile(pathOf(id), bytes, { flag: 'wx', mode: 0o600 }); // 'wx': never overwrite an existing file
    },
    open: async (id) => {
      const stream = createReadStream(pathOf(id));
      return new Promise((done) => {
        stream.once('open', () => done(stream));
        stream.once('error', () => done(null));
      });
    },
  };
};
