export class ErroreBanco extends Error {
  constructor(messaggio: string) {
    super(messaggio);
    this.name = "ErroreBanco";
  }
}
