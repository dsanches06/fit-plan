export default class BaseAIProvider {
  constructor(name, model) {
    this.name = name
    this.model = model
  }

  async generateText() {
    throw new Error(`${this.name} não implementa generateText().`)
  }

  async generateJson() {
    throw new Error(`${this.name} não implementa generateJson().`)
  }
}
