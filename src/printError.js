function printError(mess) {
  console.error(mess);
  process.exitCode = 1;
}

export { printError };
