import { printError } from "./printError.js";
import { validateDescriptionTask } from "./validators.js";
import { dbOpenFile, dbWriteJSONFile, dbCloseFile, dbReadJSONFile } from "./db.js";
import { createTemplateInfoUser, helperCreatTask, helperFileAddTask, helperGenerateId } from "./helpers.js";

// I use a array because i don't want lost error
const arrErrors = [];
const pathFileBD = "./data/database.json";
const pathFileUser = "./data/userInfo.json";

async function handlerAddTask(inputUser) {
  // Check if the description is good
  let value;
  let fdDB;
  let fdUser;
  let userInfoJSON;

  try {
    if (!(value = validateDescriptionTask(inputUser.slice(1))).valid) {
      throw new Error(value.message);
      // printError(value.message);
    }

    // Open the db file
    fdDB = await dbOpenFile(pathFileBD);

    try {
      // Open the user data file
      fdUser = await dbOpenFile(pathFileUser);

      // Take a info of user
      userInfoJSON = await dbReadJSONFile(fdUser);

      // If info user is [] (not exist), inizializate with default valude
      if (!userInfoJSON.length) {
        userInfoJSON = createTemplateInfoUser();

        await dbWriteJSONFile(fdUser, userInfoJSON);
      }
    } catch (error) {
      arrErrors.push(error);
    }

    // Read a db file
    const tasksJSONFile = await dbReadJSONFile(fdDB);

    // Generate id
    const _id = helperGenerateId(fdUser, tasksJSONFile, userInfoJSON);

    // Creat a task
    const task = helperCreatTask(_id, inputUser.slice(1));

    // Add a task in un array
    const tasksJSON = await helperFileAddTask(tasksJSONFile, task);

    // Write array in file json
    await dbWriteJSONFile(fdDB, tasksJSON);
    console.log("Task aggiunto");

    // Update file userInfo
    if (userInfoJSON) {
      if (_id < userInfoJSON[0].totalTaskCreat) userInfoJSON[0].totalTaskCreat++;
      else userInfoJSON[0].totalTaskCreat = _id + 1;
      // throw new Error("File userInfo non apperto, non salvato i dati cazzo");
      await dbWriteJSONFile(fdUser, userInfoJSON);
    }
  } catch (error) {
    //if i have a error in the normal esexution, put the error in array
    arrErrors.push(error);
  } finally {
    try {
      /*
       * Colse file:
       * 2° try differenti because if not, if the first close fall the second close not run
       */
      try {
        if (fdDB) await dbCloseFile(fdDB);
      } catch (error) {
        arrErrors.push(error);
      }

      try {
        if (fdUser) await dbCloseFile(fdUser);
      } catch (error) {
        arrErrors.push(error);
      }
    } catch (error) {
      arrErrors.push(error);
    }
    if (arrErrors.length) throw new AggregateError(arrErrors, `ERROR: add error file, num error: ${arrErrors.length}`);
  }
}

export { handlerAddTask };
