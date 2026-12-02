import { printError } from "./printError.js";
import { validateDescriptionTask } from "./validators.js";
import { handlerAddTask, handlerUpdateTask, handlerDeleteTask, handlerChangeStateTask } from "./handlers.js";

async function routerList(inputUser) {
  switch (inputUser[1]) {
    case undefined:
      console.log("list");
      break;
    case "done":
      console.log("done");
      break;
    case "todo":
      console.log("todo");
      break;
    case "in-progress":
      // console.log(inputUser);
      console.log("in-progress");
      break;
    default:
      printError("The entered command in 'list' is invalid");
      break;
  }
}

// This is a router for the comando
async function routerComand(inputUser) {
  switch (inputUser[0]) {
    case "add":
      await handlerAddTask(inputUser);
      break;
    case "update":
      await handlerUpdateTask(inputUser);
      break;
    case "delete":
      await handlerDeleteTask(inputUser);
      break;
    case "mark-in-progress":
      await handlerChangeStateTask(inputUser);
      break;
    case "mark-done":
      console.log("mark-done");
      break;
    case "list":
      routerList(inputUser);
      break;
    default:
      throw new Error("The entered command is invalid");
  }
}

export { routerComand };
