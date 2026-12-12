/**
 * @fileoverview Contrato comum para provedores de IA.
 * Groq e Gemini implementam geração de texto e JSON.
 */

export default class BaseAIProvider {
  constructor(name, model) {
    this.name = name
    this.model = model
  }

  async generateText() {
    // Cada provedor implementa a geração textual específica.
    throw new Error(`${this.name} não implementa generateText().`)
  }

  async generateJson() {
    // Cada provedor implementa a geração JSON específica.
    throw new Error(`${this.name} não implementa generateJson().`)
  }
}
