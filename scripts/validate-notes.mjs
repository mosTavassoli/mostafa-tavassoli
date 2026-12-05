import { listNoteFiles, readNoteFile } from "../src/lib/note-source.mjs";

const files = listNoteFiles();
if (!files.length) {
  console.error("No Markdown notes found.");
  process.exitCode = 1;
}
for (const file of files) {
  try {
    readNoteFile(file);
  } catch (error) {
    console.error(error.message.startsWith(`${file}:`) ? error.message : `${file}: ${error.message}`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`Validated ${files.length} notes.`);
