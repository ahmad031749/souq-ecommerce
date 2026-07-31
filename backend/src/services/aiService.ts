import axios from "axios";
import { env } from "../config/env";
import { productRepository } from "../repositories/ProductRepository";

/**
 * AI Assistant: uses OpenAI when OPENAI_API_KEY is set, otherwise a mock AI.
 * Always grounded in the live product catalog.
 */
export const aiService = {
  async ask(question: string) {
    const { items } = await productRepository.findPaginated({ page: 1, limit: 30 });
    const catalog = items.map((p: { name: string; price: string; description: string | null; stock: number }) =>
      `- ${p.name} ($${p.price}, stock: ${p.stock}): ${p.description ?? ""}`).join("\n");

    if (env.openaiApiKey) {
      const { data } = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: `You are a helpful e-commerce shopping assistant. Recommend products and answer questions using ONLY this catalog:\n${catalog}` },
            { role: "user", content: question }
          ],
          max_tokens: 300
        },
        { headers: { Authorization: `Bearer ${env.openaiApiKey}` } }
      );
      return { answer: data.choices[0].message.content, provider: "openai" };
    }
    return { answer: this.mockAnswer(question, items), provider: "mock" };
  },

  mockAnswer(question: string, items: { name: string; price: string; description: string | null }[]) {
    const q = question.toLowerCase();
    const matches = items.filter(
      (p) => q.split(/\s+/).some((w) => w.length > 3 && (p.name.toLowerCase().includes(w) || (p.description ?? "").toLowerCase().includes(w)))
    );
    if (matches.length)
      return `Based on your question, I recommend: ${matches.slice(0, 3).map((p) => `${p.name} ($${p.price})`).join(", ")}. Would you like more details on any of these?`;
    const top = items.slice(0, 3).map((p) => `${p.name} ($${p.price})`).join(", ");
    return `I couldn't find an exact match, but our popular products are: ${top}. Could you tell me more about what you're looking for?`;
  }
};
