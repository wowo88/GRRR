
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { RoadmapNode, NodeStatus, ChatMessage, UserStats, UserInsight, Goal, Language } from "../types";
import { SYSTEM_INSTRUCTION_ROADMAP, SYSTEM_INSTRUCTION_COACH } from "../constants";

const apiKey = process.env.API_KEY || ''; 

const genAI = new GoogleGenAI({ apiKey });

// Schema for Roadmap Generation
const roadmapSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          durationEstimate: { type: Type.STRING },
          deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "description", "durationEstimate", "deliverables", "tips"]
      }
    }
  },
  required: ["steps"]
};

// Schema for Decomposing a Failed Node
const decompositionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    subSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          durationEstimate: { type: Type.STRING },
          deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "description", "durationEstimate", "deliverables", "tips"]
      },
      description: "A list of 2-3 smaller steps that replace the failed step"
    }
  },
  required: ["subSteps"]
};

// Schema for Goal Pivoting
const pivotSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    newGoalTitle: { type: Type.STRING, description: "A slightly easier, more achievable version of the original goal" },
    encouragement: { type: Type.STRING, description: "Why this pivot is a smart strategic move" }
  },
  required: ["newGoalTitle", "encouragement"]
};

// Schema for User Insights
const insightsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    resilienceScore: { type: Type.NUMBER, description: "Score 0-100 based on persistence" },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    strategicTips: { type: Type.ARRAY, items: { type: Type.STRING } },
    psychologicalProfile: { type: Type.STRING, description: "Short summary of their working style" }
  },
  required: ["resilienceScore", "strengths", "weaknesses", "strategicTips", "psychologicalProfile"]
};

export const generateRoadmap = async (goalDescription: string, language: Language): Promise<RoadmapNode[]> => {
  try {
    const langInstruction = language === 'he' ? "IMPORTANT: Generate the JSON content (titles, descriptions) in Hebrew." : "Generate content in English.";
    
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a strategic, step-by-step roadmap for: "${goalDescription}". 
      Generate 5-8 sequential steps. ${langInstruction}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_ROADMAP,
        responseMimeType: "application/json",
        responseSchema: roadmapSchema,
        temperature: 0.7,
      },
    });

    const data = JSON.parse(response.text || "{}");
    
    if (!data.steps) return [];

    return data.steps.map((step: any, index: number) => ({
      id: `node-${Date.now()}-${index}`,
      ...step,
      status: NodeStatus.PENDING, // All pending, user chooses start
      isExpanded: index === 0,
      chatHistory: []
    }));

  } catch (error) {
    console.error("Gemini Roadmap Error:", error);
    throw new Error("Failed to generate roadmap.");
  }
};

// Streaming Chat
export async function* streamChatResponse(
  node: RoadmapNode, 
  userMessage: string, 
  history: ChatMessage[],
  language: Language
) {
  try {
    const langInstruction = language === 'he' ? "Respond in Hebrew." : "Respond in English.";

    const chat = genAI.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_COACH + `\nContext: Coaching user on step "${node.title}". ${langInstruction}`,
        temperature: 0.7,
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    const result = await chat.sendMessageStream({ message: userMessage });
    
    for await (const chunk of result) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Chat Stream Error:", error);
    yield language === 'he' ? "שגיאת התחברות. אנא נסה שוב." : "Connection interruption. Please try again.";
  }
}

// Decompose a failed node into smaller steps
export const decomposeNode = async (node: RoadmapNode, language: Language): Promise<RoadmapNode[]> => {
  try {
    const langInstruction = language === 'he' ? "IMPORTANT: Generate the JSON content in Hebrew." : "Generate content in English.";

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `The user FAILED this step: "${node.title}". Description: "${node.description}".
      Break this specific step down into 2-3 much smaller, easier, micro-steps (Micro-Habits) so they can move forward.
      ${langInstruction}`,
      config: {
        systemInstruction: "You are a strategic simplifier. When a task is too big, break it down.",
        responseMimeType: "application/json",
        responseSchema: decompositionSchema,
      }
    });

    const data = JSON.parse(response.text || "{}");
    if (!data.subSteps) return [];

    return data.subSteps.map((step: any, index: number) => ({
      id: `sub-${node.id}-${index}`,
      ...step,
      status: NodeStatus.PENDING,
      chatHistory: []
    }));
  } catch (error) {
    console.error("Decomposition Error:", error);
    return [];
  }
};

// Pivot to easier goal with context awareness
export const pivotGoal = async (currentGoalTitle: string, failureHistory: string[], language: Language): Promise<{ newTitle: string, encouragement: string }> => {
  try {
    const langInstruction = language === 'he' ? "IMPORTANT: Generate the JSON content in Hebrew." : "Generate content in English.";

    const context = failureHistory.length > 0 
      ? `The user started with "${failureHistory[0]}", then failed at "${failureHistory[failureHistory.length - 1]}".` 
      : `The user started with "${currentGoalTitle}".`;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        User situation: ${context}
        They are currently failing at: "${currentGoalTitle}" and feel desperate.
        
        Task: Suggest a "Next Best Alternative" that is a hierarchical downgrade in difficulty.
        Examples: 
        - "Computer Science Degree" -> "Software Engineering Diploma (Handassai)" -> "Coding Bootcamp" -> "Online Python Course".
        - "Run Marathon" -> "Run Half Marathon" -> "Run 10k".
        
        Return a JSON with a new goal title and an encouragement message.
        ${langInstruction}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: pivotSchema,
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
        newTitle: data.newGoalTitle || "Simplified Goal",
        encouragement: data.encouragement || "Let's adjust the scope to ensure victory."
    };
  } catch (error) {
    console.error("Pivot Error:", error);
    return { newTitle: currentGoalTitle + " (Simplified)", encouragement: "Let's try a different approach." };
  }
};

// Generate User Insights (The "Brain" View)
export const generateUserInsights = async (goal: Goal | null, stats: UserStats, language: Language): Promise<UserInsight> => {
  try {
    const langInstruction = language === 'he' ? "IMPORTANT: Generate the JSON content in Hebrew." : "Generate content in English.";

    const prompt = `
      Analyze this user's performance data to create a High-Level Psychological Profile.
      
      Data:
      - Current Goal: ${goal?.title || "None"}
      - Pivot History (Failures): ${JSON.stringify(goal?.pivotHistory || [])}
      - Steps Completed: ${stats.stepsCompleted}
      - Current Streak: ${stats.currentStreak}
      - Nodes Status: ${JSON.stringify(goal?.nodes.map(n => ({ title: n.title, status: n.status })) || [])}

      Task:
      1. Calculate a "Resilience Score" (0-100). High if they pivot/retry, Low if they quit.
      2. Identify 3 Key Strengths (e.g., "Action Oriented", "Great Planner").
      3. Identify 3 Weaknesses/Growth Areas (e.g., "Overambitious", "Struggles with consistency").
      4. Provide 3 Strategic Tips for long-term success.
      5. Write a short Psychological Profile summary (2 sentences).

      Return JSON.
      ${langInstruction}
    `;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: insightsSchema,
      }
    });

    return JSON.parse(response.text || "{}") as UserInsight;
  } catch (error) {
    console.error("Insights Error:", error);
    // Fallback data
    return {
      resilienceScore: 75,
      strengths: ["Ambition", "Curiosity"],
      weaknesses: ["Consistency"],
      strategicTips: ["Focus on small wins", "Don't break the chain"],
      psychologicalProfile: "You have great vision but need to focus on micro-execution."
    };
  }
};
