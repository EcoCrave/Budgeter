import { GoogleGenAI, Type } from "@google/genai";
import { Project, Category } from "../types";

// Initialize Gemini AI
// Note: process.env.API_KEY is assumed to be available in the build environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ParsedTransaction {
    type: 'EXPENSE' | 'REVENUE';
    date: string;
    amount: number; // in cents
    description: string; // Item name
    quantity?: number;
    unitPrice?: number; // in cents
    projectName: string;
    categoryName?: string; // Required for expenses
    projectId?: string; // If matched
    categoryId?: string; // If matched
    confidence: 'HIGH' | 'LOW';
    issue?: string;
}

export interface AnalysisResult {
    transactions: ParsedTransaction[];
    issues: string[];
    summary: string;
}

export const analyzeExpenseFile = async (
    fileContent: any[], 
    projects: Project[], 
    categories: string[] // Just names of common categories or all categories across projects
): Promise<AnalysisResult> => {
    
    // Prepare context for the model
    const projectList = projects.map(p => ({ id: p.id, name: p.name }));
    
    const prompt = `
    You are an expert accounting assistant. I will provide you with raw JSON data derived from an Excel workbook (potentially multiple sheets).
    
    Your task is to parse this data into a structured list of financial transactions (Expenses and Revenues).
    
    Here is the context of existing data in the system:
    Existing Projects: ${JSON.stringify(projectList)}
    Common Categories: ${JSON.stringify(categories)}

    Rules for parsing:
    1.  **Scope**: Analyze ALL provided data from all sheets. The field '__sheetName' indicates the sheet source.
    2.  **Type Classification**: 
        -   **CRITICAL**: If a row comes from a sheet named "Bank", "Cheque", "Deposit", "Inflow", or "Revenue", classify it as **REVENUE**.
        -   If a row contains fields like "Chq No", "Cheque No", "Deposit", "Credit", or "Received", classify it as **REVENUE**.
        -   Otherwise, classify it as **EXPENSE**.
    3.  **Item Details**:
        -   **For EXPENSES**: Extract the **Item Name** or Description.
        -   **For REVENUES**: Construct the description as "Cheque [No] - [Beneficiary/Details]". If no cheque number, use the description/details column.
        -   Extract **Units/Quantity** if available (Expenses only).
        -   Extract **Unit Price** if available (Expenses only).
        -   **Total Amount**: Convert to integer cents (e.g., $10.50 becomes 1050). Ensure you use the correct column for the amount (e.g., 'Debit' for expenses, 'Credit' or 'Amount' for revenues).
    4.  **Date**: Standardize to ISO 8601 (YYYY-MM-DD).
    5.  **Project Matching**: Match the 'Project Name' column to an Existing Project ID. Use fuzzy matching. If no match, suggest the project name found in the file.
    6.  **Category (Expenses Only)**: Identify the category. If it matches a common category, use it. If it's new, suggest a name. Revenue does not need a category.
    7.  **Prioritization**: Prioritize itemized detail rows over summary rows.
    
    Return a JSON object with the following structure:
    {
      "transactions": [
        {
          "type": "EXPENSE" | "REVENUE",
          "date": "string",
          "amount": number,
          "description": "string",
          "quantity": number (optional),
          "unitPrice": number (optional, in cents),
          "projectName": "string",
          "categoryName": "string (optional for revenue)",
          "projectId": "string (optional, if matched)",
          "confidence": "HIGH" | "LOW",
          "issue": "string (optional, describe if there is confusion)"
        }
      ],
      "issues": ["string (list of general global issues or confusion found)"],
      "summary": "string (brief summary of what was found)"
    }

    Raw Data:
    ${JSON.stringify(fileContent).slice(0, 30000)} // Limit payload size
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        transactions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    type: { type: Type.STRING, enum: ["EXPENSE", "REVENUE"] },
                                    date: { type: Type.STRING },
                                    amount: { type: Type.INTEGER },
                                    description: { type: Type.STRING },
                                    quantity: { type: Type.NUMBER, nullable: true },
                                    unitPrice: { type: Type.INTEGER, nullable: true },
                                    projectName: { type: Type.STRING },
                                    categoryName: { type: Type.STRING, nullable: true },
                                    projectId: { type: Type.STRING, nullable: true },
                                    confidence: { type: Type.STRING, enum: ["HIGH", "LOW"] },
                                    issue: { type: Type.STRING, nullable: true },
                                },
                                required: ["type", "date", "amount", "description", "projectName", "confidence"]
                            }
                        },
                        issues: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        },
                        summary: { type: Type.STRING }
                    },
                    required: ["transactions", "issues", "summary"]
                }
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response from AI");
        
        return JSON.parse(text) as AnalysisResult;

    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return {
            transactions: [],
            issues: ["Failed to analyze file with AI. Please check the file format."],
            summary: "Error during analysis."
        };
    }
};