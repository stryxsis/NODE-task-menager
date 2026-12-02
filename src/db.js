import fs from "node:fs/promises";
import { printError } from "./printError.js";
import { createTemplateInfoUser } from "./helpers.js";

const { O_CREAT, O_RDWR } = fs.constants;

/**
 * Opens a file
 *
 * @param {string} urlDB - path of the file
 * @returns {Promise<import('node:fs/promises').FileHandle>} - a handler for open a file
 */
async function dbOpenFile(urlDB) {
  const fileDescriptorDB = await fs.open(urlDB, O_RDWR | O_CREAT);
  console.log(`FD: ${fileDescriptorDB.fd} is open...`);
  return fileDescriptorDB;
}

// Function for close db
async function dbCloseFile(fileDescriptorDB) {
  const fd = fileDescriptorDB.fd;
  await fileDescriptorDB.close();
  console.log(`FD: ${fd} is close!!`);
}

/**
 * Read file trassform in JSON struct for js
 *
 * @param {Promise<import('node:fs/promises').FileHandle>} fd - handler file
 * @returns {JSON} JSON struct readable js
 */
async function dbReadJSONFile(fd) {
  let tasksJSON = [];

  // Read the file, the file is just open
  // if (fd.fd == 28) throw new Error(`Errore nella lettura del file ${fd.fd}`);
  const tasks = await fd.readFile();
  const taskToString = tasks.toString();

  // If inside the there is a objec, i take this object, transsform in string, trassform in javaScript object and put in variable
  if (tasks.length > 0) {
    const readTasksJSON = JSON.parse(taskToString);

    // Putt the object in a array
    readTasksJSON.forEach((el) => tasksJSON.push(el));
  }
  return tasksJSON;
}

// Function for write in a file
async function dbWriteJSONFile(fd, contentJSON) {
  // if (fd.fd == 28) throw new Error("Primo file scrittura fallito");
  await fd.write(JSON.stringify(contentJSON, null, 2), 0);
}

export { dbOpenFile, dbCloseFile, dbReadJSONFile, dbWriteJSONFile };
