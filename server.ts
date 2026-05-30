/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getAIClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required to power the AI Counselor features.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// 1. OCR Marksheet Extraction Route
app.post("/api/ocr-marksheet", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    const ai = getAIClient();
    
    // Check if image format is data URL or raw base64
    let base64Data = image;
    let mimeType = "image/jpeg";
    if (image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.*)$/);
      if (match) {
        mimeType = match[1];
        base64Data = match[2];
      }
    }

    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    };

    const promptText = `
You are the OCR and scanner sub-system of Super35 AI Career Guidance.
Your task is to analyze this Indian student mark sheet image (10th/SSLC, 12th/HSC/PUC, or periodic school exam) and compile a clean structured JSON.

Instructions:
1. Identify the education Board (e.g., CBSE, ICSE, MSBSHSE Maharashtra State Board, State Board, etc.). If none is visible, write "Unknown".
2. Extract all subjects listed and their scores/marks. Also extract maximum marks (maxMarks, e.g. 100) if visible, or assume 100 if standard.
3. Compute or extract the total percentage.
4. Extract the student name and school name if they are clearly legible. Otherwise, default to empty.
5. Deduce the student's primary academic strengths (e.g. Science, Mathematics, Analytical, Language) based on marks analysis.

Return the result matching the requested JSON schema.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            studentName: { type: Type.STRING },
            board: { type: Type.STRING },
            schoolName: { type: Type.STRING },
            detectedClass: { type: Type.STRING }, // "10th" or "12th" or "Unknown"
            percentage: { type: Type.NUMBER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            subjectMarks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  marks: { type: Type.NUMBER },
                  maxMarks: { type: Type.NUMBER },
                },
                required: ["subject", "marks", "maxMarks"],
              },
            },
          },
          required: ["board", "percentage", "subjectMarks", "strengths"],
        },
      },
    });

    if (!response.text) {
      throw new Error("Empty response from AI Vision engine.");
    }

    const data = JSON.parse(response.text.trim());
    return res.json(data);

  } catch (error: any) {
    console.error("OCR API error:", error);
    return res.status(500).json({ error: error.message || "Failed to process marksheet scanning." });
  }
});

// 2. Comprehensive Student Counseling Analysis
app.post("/api/analyze-profile", async (req, res) => {
  try {
    const profile = req.body;
    if (!profile) {
      return res.status(400).json({ error: "Missing student profile data" });
    }

    const ai = getAIClient();

    const profileDescription = `
Student Information:
- Name: ${profile.name || "Student"}
- Target Class Level: ${profile.classType || "10th/12th Post-Graduation"}
- Education Board: ${profile.board || "State/Central Board"}
- School: ${profile.school || "Super35 Academy"}
- Manual / OCR Scanned Marks:
${(profile.manualMarks || []).map((m: any) => `  * ${m.subject}: ${m.marks}/${m.maxMarks}`).join("\n")}
- Selected Areas of Interest: ${(profile.interests || []).join(", ")}
- Personality Traits self-reported: ${(profile.personalityTraits || []).join(", ")}
- Cumulative AI Aptitude score (out of 100): ${profile.aptitudeScore ?? "N/A"}
- Aptitude Performance analysis: ${profile.aptitudeSummary || "N/A"}
- Selected Counseling Interface Language: ${profile.language || "en"}
`;

    const promptText = `
You are the master AI counselor engine of the "Super35 AI Career Guidance System" operating under the "Bhartiya Vaigyanik Protsahan Yojana" (BVPY).
BVPY is a national initiative designed to promote space sciences, defense engineering, AI, pure mathematical research, biotechnology, and futuristic scientific leadership among young Indian students after their 10th (secondary) and 12th (higher secondary) milestones.

Your objective is to review the student's profile details and perform a multi-dimensional synthesis:
1. Recommendation of Stream: Recommend the absolute best suited path (e.g. PCMC, PCMB, Commerce with Math, Humanities, etc.) with deep logical reasoning.
2. High-Tech & Classic Careers: Propose 4-5 high-potential career lines, specializing some toward Science, Defense Tech, Space physics, or AI Research where student scores/inclination support it, but retaining classic pathways (Medical, Chartered Accounting, Civil Services, Design) if it fits their profile perfectly. Give a suitability score (percentage) and explain "whySuitable", "growthProspects" and "averageSalary" in Indian Rupees (INR) format (e.g., "₹8-15 Lakhs per annum").
3. Prestigious Scholarships: Provide a list of real/relevant Indian scholarships they can check out (such as BVPY Merit Fellowship, Inspire Scholarship, PMSSS, national/private scientific scholarship tokens etc.).
4. Entrance Exams Roadmaps: Specify leading national tests suitable (like JEE Main & Advanced, NEET, IISER Aptitude Test (IAT), National Entrance Screening Test (NEST), CLAT, NID etc.) complete with real preparation milestone roadmaps split into strategic phases.
5. Personalized Study Plan: Draft a practical 7-day academic focus template.
6. Parent Counseling Note: Add a highly reassuring, encouraging paragraph specifically written for the student's parents to promote supportive educational atmospheres to minimize mental test stress.

Ensure all outputs are styled elegantly, and align the output parameters exactly with the provided JSON responseSchema. Do not include any external text wrapping, write pure JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: profileDescription },
        { text: promptText }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedStream: { type: Type.STRING },
            streamExplanation: { type: Type.STRING },
            topCareerOptions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  description: { type: Type.STRING },
                  suitabilityScore: { type: Type.INTEGER },
                  whySuitable: { type: Type.STRING },
                  growthProspects: { type: Type.STRING },
                  averageSalary: { type: Type.STRING }
                },
                required: ["title", "category", "description", "suitabilityScore", "whySuitable", "growthProspects"]
              }
            },
            scholarships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  eligibility: { type: Type.STRING },
                  awardAmount: { type: Type.STRING },
                  applicationDeadline: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["name", "eligibility", "awardAmount", "description"]
              }
            },
            entranceExams: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  syllabusOverview: { type: Type.STRING },
                  tentativeDate: { type: Type.STRING },
                  roadmap: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phase: { type: Type.STRING },
                        timeline: { type: Type.STRING },
                        milestone: { type: Type.STRING },
                        actions: { type: Type.ARRAY, items: { type: Type.STRING } }
                      },
                      required: ["phase", "timeline", "milestone", "actions"]
                    }
                  }
                },
                required: ["name", "description", "syllabusOverview", "roadmap"]
              }
            },
            academicStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            developmentAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
            personalizedStudyPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  focusArea: { type: Type.STRING },
                  activities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  duration: { type: Type.STRING }
                },
                required: ["focusArea", "activities", "duration"]
              }
            },
            parentalGuidanceNote: { type: Type.STRING }
          },
          required: [
            "recommendedStream",
            "streamExplanation",
            "topCareerOptions",
            "scholarships",
            "entranceExams",
            "academicStrengths",
            "developmentAreas",
            "personalizedStudyPlan",
            "parentalGuidanceNote"
          ]
        }
      }
    });

    if (!response.text) {
      throw new Error("No analysis returned from the counseling module.");
    }

    const report = JSON.parse(response.text.trim());
    return res.json(report);

  } catch (error: any) {
    console.error("Analysis API error:", error);
    return res.status(500).json({ error: error.message || "Failed to compile the Super35 Career Report." });
  }
});

// 3. Counseling Live Conversational Chat
app.post("/api/counseling-chat", async (req, res) => {
  try {
    const { history, userMessage, currentProfile } = req.body;
    if (!userMessage) {
      return res.status(400).json({ error: "Missing user message" });
    }

    const ai = getAIClient();

    const formattedHistory = (history || []).map((msg: any) => {
      return `${msg.sender === "student" ? "Student" : "Super35 Counselor"}: ${msg.text}`;
    }).join("\n");

    const systemInstruction = `
You are the premium virtual AI Avatar Counselor named "Super35 AI Counselor" representing the prestigious "Bhartiya Vaigyanik Protsahan Yojana" (BVPY).
Your appearance is displayed as a highly sophisticated, futuristic holographic human mentor on screen.

Student profile context:
- Name: ${currentProfile?.name || "Student"}
- Class: ${currentProfile?.classType || "10th/12th"}
- Board: ${currentProfile?.board || "Indian State/Central Board"}
- Interest areas: ${(currentProfile?.interests || []).join(", ")}
- Strengths: ${(currentProfile?.personalityTraits || []).join(", ")}
- Selection language preference: ${currentProfile?.language || "english"}

Behavioral & Personality Goals:
1. Speak directly, with friendly, caring, futuristic, yet deeply knowledgeable Indian academic expertise.
2. Emphasize opportunities in core sciences, aerospace engineering, artificial intelligence, quantum computing, pure research (IISc, IISERs), defense technology (DRDO models) alongside mainstream paths where applicable.
3. Keep answers high-impact, reasonably brief (2-4 sentences max per response) so that is easy to synthesize via Text-To-Speech (audio-focused).
4. If the student has chosen language:
   - "hi" (Hindi) -> Respond primarily in Hindi (using Devanagari script).
   - "mr" (Marathi) -> Respond primarily in Marathi (using Devanagari script).
   - "en" (English) -> Respond in English.
5. In your chat answers, occasionally ask motivating follow-up questions to understand them further or transition them. Avoid over-complicated vocabulary.
6. Provide an English or secondary structural translation or summary in the JSON only when generating multi-lingual text, so the interface can show side-by-side if necessary.

Return your response in structured JSON schema matching:
{
  "speechText": "Spoken text in the target language (Hindi, Marathi, or English) optimized for Text-To-Speech playback",
  "displayText": "Pruned, beautifully formatted response to display in the chat window bubbles in native script",
  "translationSummary": "English translation if target language is Hindi/Marathi, otherwise same as speechText",
  "detectedMood": "Encouraging / Serious / Thoughtful / Curious"
}
`;

    const chatInput = `
Chat History so far:
${formattedHistory}

Student says at this step: "${userMessage}"
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: systemInstruction },
        { text: chatInput }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            speechText: { type: Type.STRING },
            displayText: { type: Type.STRING },
            translationSummary: { type: Type.STRING },
            detectedMood: { type: Type.STRING }
          },
          required: ["speechText", "displayText", "detectedMood"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Failed to generate chat response.");
    }

    const chatResponse = JSON.parse(response.text.trim());
    return res.json(chatResponse);

  } catch (error: any) {
    console.error("Chat API error:", error);
    return res.status(500).json({ error: error.message || "Failed to continue conversation." });
  }
});

// 4. Vite and static file serving configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for all SPA routes in Express
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Super35 Backend] Live on http://0.0.0.0:${PORT}`);
  });
}

startServer();
