import { dbReadJSONFile, dbWriteJSONFile } from "./db.js";

// Template fot creat a messagge validation
function createValidationResult(valid, message) {
  return { valid: valid, message: message };
}

// Template for creat a task
function createTemplateTask(id, desscription, status, creatdAt, updateAt) {
  return { id, desscription, status, creatdAt, updateAt };
}

// TEmplate for inizializate a userInfo file
function createTemplateInfoUser() {
  return [{ totalTaskCreat: 0 }];
}

// function helperIsValidJSON(JSONString) {
//   try {
//     JSON.parse(JSONString);
//     return { value: true, message: "ok" };
//   } catch (error) {
//     return { value: false, message: error };
//   }
// }

// Helper for take Houar
function helperGetNowTime() {
  const nowTimeOBJ = new Date();
  const romeTime = nowTimeOBJ.toLocaleString("it-IT", {
    timeZone: "Europe/Rome",
    // dateStyle: "full",
    // timeStyle: "long",
  });

  return `${romeTime}`;
}

// Helper for creat a task
function helperCreatTask(id, dess) {
  const _id = id;
  const _dess = dess[0].trim();
  return createTemplateTask(_id, _dess, "todo", helperGetNowTime(), null); // Creat a task
}

// START FUNCTION FOR MANUPULATE DB
async function helperFileAddTask(tasksJSONFile, task) {
  tasksJSONFile.push(task); // Add a new task in the array

  return tasksJSONFile;
}

function helperGenerateId(fd, tasksJSONFile, userInfo) {
  let _id;
  if (tasksJSONFile.length > 0) _id = tasksJSONFile[tasksJSONFile.length - 1].id + 1;
  else if (userInfo && userInfo[0]) _id = userInfo[0].totalTaskCreat;
  else _id = 0;
  return _id;
}

function helperSerchTask(id, tasksJSON) {
  return tasksJSON.filter((el) => el.id === id)[0];
}

function helperDeleteTask(id, tasksJSON) {
  return tasksJSON.filter((el) => {
    return el.id !== id;
  });
}

export { createValidationResult, createTemplateInfoUser, helperFileAddTask, helperCreatTask, helperGenerateId, helperSerchTask, helperGetNowTime, helperDeleteTask };
