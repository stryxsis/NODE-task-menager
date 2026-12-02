import { printError } from "./printError.js";
import { validateDescriptionTask, validateIdUserInput } from "./validators.js";
import { dbOpenFile, dbWriteJSONFile, dbCloseFile, dbReadJSONFile } from "./db.js";
import { createTemplateInfoUser, helperCreatTask, helperFileAddTask, helperGenerateId, helperGetNowTime, helperSerchTask, helperDeleteTask } from "./helpers.js";

// I use a array because i don't want lost error
const arrErrors = [];

// .env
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

// handler for menagment update command
async function handlerUpdateTask(inputUser) {
  let fdDB;

  try {
    let idValidate;
    let dessValidate;
    let taskTag;

    // Validate id
    if (!(idValidate = validateIdUserInput(inputUser.slice(1))).valid) {
      arrErrors.push(new Error(idValidate.message));
      throw new Error("ERROR: update faild.\nREFERENCE: update <id> (put number no string) '<new Description>' (string)");
    }

    // Validate des
    if (!(dessValidate = validateDescriptionTask(inputUser.slice(2))).valid) {
      throw new Error(dessValidate.message);
    }

    const idUser = Number(inputUser[1]);
    const newDess = inputUser[2].trim();

    // Take handler file db
    fdDB = await dbOpenFile(pathFileBD);

    // Take all toDo
    const tasksJSONFile = await dbReadJSONFile(fdDB);

    // Serch tag todo in the toDo file
    if (!(taskTag = helperSerchTask(idUser, tasksJSONFile))) {
      throw new Error("task not found, id is correct? use command list for view all task end control if your id exist");
    }

    // Change dess, I exploit Object References → Shallow Copy for modifed the principal obj
    // taskTag have a referens at tasksJSONFile[id]
    taskTag.desscription = newDess;
    taskTag.updateAt = helperGetNowTime();

    // Truncate the file to 0, eviting to brake a json file
    await fdDB.truncate(0);

    // Write in the file
    await dbWriteJSONFile(fdDB, tasksJSONFile);
    console.log("Task updated");

    // console.log(taskTag);
  } catch (error) {
    arrErrors.push(error);
  } finally {
    try {
      if (fdDB) await dbCloseFile(fdDB);
    } catch (error) {
      arrErrors.push(error);
    }

    // console.log(inputUser);
    if (arrErrors.length) throw new AggregateError(arrErrors, `ERROR: update error file, num error: ${arrErrors.length}`);
  }
}

async function handlerDeleteTask(inputUser) {
  let fdDB;

  try {
    let idValidate;

    if (inputUser.length > 2) {
      throw new Error("ERROR: delete faild.\nREFERENCE: delete <id> (put number no string) not put anoder argoment pleas!!!");
    }

    // Validate id
    console.log();
    if (!(idValidate = validateIdUserInput(inputUser.slice(1))).valid) {
      arrErrors.push(new Error(idValidate.message));
      throw new Error("ERROR: delete faild.\nREFERENCE: delete <id> (put number no string)");
    }

    const idUser = Number(inputUser[1]);

    // take handler file
    fdDB = await dbOpenFile(pathFileBD);

    // Take all toDo
    let tasksJSONFile = await dbReadJSONFile(fdDB);

    // Serch tag todo in the toDo file
    if (!helperSerchTask(idUser, tasksJSONFile)) {
      throw new Error("task not found, id is correct? use command list for view all task end control if your id exist");
    }

    if (!(tasksJSONFile = helperDeleteTask(idUser, tasksJSONFile))) {
      throw new Error("ERRORE: the helperDeleteTask faild");
    }

    await fdDB.truncate(0);

    await dbWriteJSONFile(fdDB, tasksJSONFile);
  } catch (error) {
    arrErrors.push(error);
  } finally {
    try {
      if (fdDB) await dbCloseFile(fdDB);
    } catch (error) {
      arrErrors.push(error);
    }

    if (arrErrors.length) throw new AggregateError(arrErrors, `ERROR: delete error file, num error: ${arrErrors.length}`);
  }
}

async function handlerChangeStateTask(inputUser) {
  return;
  let fdDB;

  try {
    if (inputUser.length > 2) {
      throw new Error("ERROR: delete faild.\nREFERENCE: delete <id> (put number no string) not put anoder argoment pleas!!!");
    }
  } catch (error) {
    arrErrors.push(error);
  } finally {
    try {
      if (fdDB) await dbCloseFile(fdDB);
    } catch (error) {
      arrErrors.push(error);
    }

    if (arrErrors.length) throw new AggregateError(arrErrors, `ERROR: delete error file, num error: ${arrErrors.length}`);
  }
}

export { handlerAddTask, handlerUpdateTask, handlerDeleteTask, handlerChangeStateTask };
