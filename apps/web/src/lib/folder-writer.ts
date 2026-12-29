/**
 * Writing a captured frame into a folder the user picked.
 *
 * The browser hands back a FileSystemWritableFileStream. It is a WritableStream
 * and it also carries its own write and close, which is the pair you are meant
 * to use. Reaching for getWriter() instead takes out a lock on the stream, and
 * a locked stream cannot be closed: every save failed with "Cannot close a
 * locked stream" and the photo was lost. Either API works on its own. Mixing
 * them does not.
 */

/** What the browser gives back from createWritable(). */
export interface WritableFile {
  write(data: Blob): Promise<void>;
  close(): Promise<void>;
  abort?(reason?: unknown): Promise<void>;
}

export interface FileHandle {
  createWritable(): Promise<WritableFile>;
}

export interface DirectoryHandle {
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<DirectoryHandle>;
  getFileHandle(name: string, options?: { create?: boolean }): Promise<FileHandle>;
  readonly name: string;
}

/** Splits a path into the folders to walk and the file to write. */
export function splitPath(path: string): { folders: string[]; name: string } {
  const parts = path.split("/").filter((part) => part !== "");
  const name = parts.pop() ?? "frame.jpg";
  return { folders: parts, name };
}

/**
 * Writes one file, making any folder on the way that is not there yet.
 *
 * If the write fails the stream is abandoned rather than left open, so a half
 * written file is not left behind holding a lock on the next attempt.
 */
export async function writeIntoFolder(
  folder: DirectoryHandle,
  path: string,
  blob: Blob,
): Promise<void> {
  const { folders, name } = splitPath(path);
  let dir = folder;
  for (const part of folders) dir = await dir.getDirectoryHandle(part, { create: true });
  const file = await dir.getFileHandle(name, { create: true });
  const writable = await file.createWritable();
  try {
    await writable.write(blob);
  } catch (error) {
    await writable.abort?.(error).catch(() => undefined);
    throw error;
  }
  await writable.close();
}
