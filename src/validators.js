import { printError } from "./printError.js";
import { createValidationResult } from "./helpers.js";

// Funzione che serve a controllare se l'utente a effettivamente avviato il programma con un comando
function validateArgumentsPresence(inputUser) {
  if (inputUser.length == 0) return createValidationResult(false, "ERROR: not run program never comand: add - update - delete - mark-done - list - list done - list todo - list in-progress");
  return createValidationResult(true, "ok");
}

function validateArgumentsQuantity(inputUser, quantity) {
  if (inputUser.length !== quantity) return createValidationResult(false, "ERROR: number of arguments not coincid:");
  return createValidationResult(true, "ok");
}

// Valideta a description
function validateDescriptionTask(dess) {
  const REGEX = /\S/g;

  // Controll if the user put command in plus
  if (dess.length > 1) {
    return createValidationResult(false, "ERROR: command not correct. ES: add '<description task>'");
  }
  // controll if the user put somethings affter add
  else if (dess.length == 0) {
    return createValidationResult(false, "ERROR: the description is empty");
  }
  // controll if user puth notfhing in desscription "" or "   ".
  else if (!dess[0].length || !dess[0].match(REGEX)) {
    return createValidationResult(false, "ERROR: you dont put nothing in de description");
  }
  return createValidationResult(true, null);
}

function validateIdUserInput(id) {
  // isNumber??
  const REGEXisNumber = /^\d+$/;

  if (id.length == 0) return createValidationResult(false, "ERROR: id dont find");
  else if (!id[0].match(REGEXisNumber)) return createValidationResult(false, "ERROR: id is not a number");
  else return createValidationResult(true, "ok");
}

export { validateArgumentsPresence, validateArgumentsQuantity, validateDescriptionTask, validateIdUserInput };
