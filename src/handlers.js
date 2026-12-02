import { printError } from "./printError.js";
import { validateArgumentsQuantity, validateDescriptionTask, validateIdUserInput } from "./validators.js";
import { dbOpenFile, dbWriteJSONFile, dbCloseFile, dbReadJSONFile } from "./db.js";
import { createTemplateInfoUser, helperCreatTask, helperFileAddTask, helperGenerateId, helperGetNowTime, helperSerchTask, helperDeleteTask } from "./helpers.js";

// I use a array because i don't want lost error
const arrErrors = [];

// .env
const pathFileBD = "./data/database.json";
const pathFileUser = "./data/userInfo.json";

async function handlerAddTask(inputUser) {
  const quantityArguments = 1;

  let fdDB;
  let fdUser;
  let userInfoJSON;

  try {
    let value;
    let value2;

    if (!(value2 = validateArgumentsQuantity(inputUser.slice(1), quantityArguments)).valid) {
      const complitErrorMex = `${value2.message} CORRECT PROMT: add '<desscription>'`;
      throw new Error(complitErrorMex);
    }
    if (!(value = validateDescriptionTask(inputUser.slice(1))).valid) throw new Error(value.message);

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
  const quantityArguments = 2;

  let fdDB;

  try {
    let value;
    let idValidate;
    let dessValidate;
    let taskTag;

    if (!(value = validateArgumentsQuantity(inputUser.slice(1), quantityArguments)).valid) {
      const complitErrorMex = `${value.message} CORRECT PROMT: update <id> '<new desscription>'`;
      throw new Error(complitErrorMex);
    }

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
  const quantityArguments = 1;

  let fdDB;

  try {
    let value;
    let idValidate;

    if (!(value = validateArgumentsQuantity(inputUser.slice(1), quantityArguments)).valid) {
      const complitErrorMex = `${value.message} CORRECT PROMT: delete <id> (put number no string) not put anoder argoment pleas!!!`;
      throw new Error(complitErrorMex);
    }

    // Validate id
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

async function handlerChangeStateTask(state, inputUser) {
  const quantityArguments = 1;

  let fdDB;

  try {
    let value;
    let idValidate;
    let taskTag;

    if (!(value = validateArgumentsQuantity(inputUser.slice(1), quantityArguments)).valid) {
      const complitErrorMex = `${value.message} CORRECT PROMT: mark-in-progress | mark-done <id>`;
      throw new Error(complitErrorMex);
    }

    if (!(idValidate = validateIdUserInput(inputUser.slice(1))).valid) {
      arrErrors.push(new Error(idValidate.message));
      throw new Error("ERROR: delete faild.\nREFERENCE: mark-in-progress | mark-done <id> (put number no string)");
    }

    const idUser = Number(inputUser[1]);
    const _state = state;

    // take handler file
    fdDB = await dbOpenFile(pathFileBD);

    // Take all toDo
    let tasksJSONFile = await dbReadJSONFile(fdDB);

    // Serch tag todo in the toDo file
    if (!(taskTag = helperSerchTask(idUser, tasksJSONFile))) {
      throw new Error("task not found, id is correct? use command list for view all task end control if your id exist");
    }

    if (taskTag.status == _state) {
      console.log(`MESSAGE: The status is just: ${_state}`);
      return
    }

    taskTag.status = _state;
    taskTag.updateAt = helperGetNowTime();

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

export { handlerAddTask, handlerUpdateTask, handlerDeleteTask, handlerChangeStateTask };
