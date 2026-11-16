export class DuplicateLabelsException extends Error {
  constructor() {
    super('One or more labels already exist for this task.');
    this.name = 'DuplicateLabelsException';
  }
}
