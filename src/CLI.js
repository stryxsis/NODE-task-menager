import { printError } from "./printError.js";
import { validateArgumentsPresence } from "./validators.js";

// const arrErrors = [];

function CLI() {
  // Prendo solo quello che ha scrito l'utente
  const inputUser = process.argv.slice(2);

  // Controllo se i valori sono validi
  let value;
  if (!(value = validateArgumentsPresence(inputUser)).valid) {
    throw new Error(value.message);
  }

  // Se c'è del contenuto lo ritorna
  return inputUser;
}

export { CLI };
