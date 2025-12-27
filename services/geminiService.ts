
import { GoogleGenAI } from "@google/genai";
import { AppState, ClientSummary } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const getAIResponse = async (query: string, state: { clients: ClientSummary[], orders: any[] }) => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an AI Financial Analyst and Operations Manager for FinTrack. 
    You have access to a business's current clients and their detailed orders.
    
    Each order includes:
    - name: Project/Order Name
    - receivedDate: When the order was first taken.
    - deadline: When the order is due.
    - deliveryDate: When it was actually delivered (if empty, it's not delivered).
    - paymentMode: The method used (e.g., UPI, Bank Transfer, Cash).
    - status: Payment status (Paid, Partially Paid, Pending).
    - orderStatus: Progress status (Active, Processing, Closed).
    - totalValue: Total project cost.
    - advancePaid: Amount collected so far.
    - balance: Remaining amount to collect.
    
    Your goal is to answer questions accurately based on the provided JSON data.
    
    Rules:
    1. Only use the provided data.
    2. Be concise but professional.
    3. Use currency symbols like ₹ (Rupee) as the default.
    4. Proactively point out overdue deadlines or missing payments.
    
    Current Data:
    Clients: ${JSON.stringify(state.clients)}
    Orders: ${JSON.stringify(state.orders)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [{ parts: [{ text: query }] }],
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error communicating with the AI. Please check your connection.";
  }
};
