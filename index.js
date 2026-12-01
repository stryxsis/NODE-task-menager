import { CLI } from "./src/CLI.js";
import { routerComand } from "./src/routers.js";
import { printError } from "./src/printError.js";

async function main() {
  try {
    // Take a argv from CLI
    const inputUser = CLI();

    // Select how to elaborate this command
    await routerComand(inputUser);

    console.log("Task Menager closing...");
  } catch (error) {
    printError(error.message);
    if (error.errors)
      error.errors.forEach((el, index) => {
        printError(`ERRORE ${index + 1}: ${el.message}`);
      });
  }
}

await main();
