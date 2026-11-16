export class WrongTaskStatusException extends Error {
  constructor() {
    super('Wrong task status transition!');
    this.name = 'WrongTaskStatusException';
  }
}

// this.name is used to set the error name, which can be useful for identifying the type of error when catching it elsewhere in the UI.

// super(...) is called to invoke the constructor of the parent Error class, passing the custom error message 'Wrong task status transition!'. This ensures that the error message is properly set and can be accessed via the message property of the error instance.
