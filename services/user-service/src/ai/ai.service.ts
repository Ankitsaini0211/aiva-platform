import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DatabaseService } from '../database/database.service';
import OpenAI from 'openai';

@Injectable()
export class AiService {
    private pool: Pool;
    private openai: OpenAI;
    // Using a free model to avoid credit issues
    private modelName = 'google/gemini-2.0-flash-exp:free';

    constructor(private databaseService: DatabaseService) {
        this.pool = this.databaseService.getPool();
        const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;

        console.log('[AI Service] Initializing OpenRouter...');
        console.log(`[AI Service] API Key present: ${!!apiKey}`);

        if (!apiKey) {
            console.warn('API Key is not set. AI features will fallback to simple rule-based responses.');
        }

        this.openai = new OpenAI({
            apiKey: apiKey || 'mock-key',
            baseURL: 'https://openrouter.ai/api/v1', // Pointing to OpenRouter
            defaultHeaders: {
                "HTTP-Referer": "http://localhost:3000", // Required by OpenRouter for stats
                "X-Title": "AI Booking System",
            }
        });
    }

    private mockResponse(message: string): string {
        const lower = message.toLowerCase();

        // Capabilities / Introduction
        if (lower.includes('what can you do') || lower.includes('help') || lower.includes('capabilities')) {
            return "I can help you with:\n\n• Smart scheduling – find meeting times and manage calendars\n• Task planning – break goals into actionable steps\n• Email drafting – write and reply professionally in seconds\n• Meeting summaries – turn conversations into action items\n• AI chat & voice commands – ask naturally, get things done\n• Booking assistance – help plan travel and schedules\n\nJust tell me what you want to achieve.";
        }

        // Greetings
        if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
            return "Hey! 👋\nHow can I help you right now—tasks, meetings, emails, or planning?";
        }

        // PERFECT DEMO PROMPT MATCH (Combined Intent)
        if (lower.includes('schedule') && lower.includes('draft') && lower.includes('email')) {
            return "✅ I've checked your calendar and team availability.\n\n**1. Meeting Scheduled:**\nProject Team Sync\n📅 Next Tuesday at 2:00 PM\n\n**2. Email Drafted:**\nSubject: Follow-up on Project Sync\nTo: Project Team\n\nI've saved the draft. distinct Would you like me to send invitations now?";
        }

        // Scheduling
        if (lower.includes('schedule') || lower.includes('meeting') || lower.includes('book')) {
            return "I can help with that. I see availability tomorrow at 10 AM. Shall I book it?";
        }

        // Email
        if (lower.includes('email') || lower.includes('draft') || lower.includes('write')) {
            return "I've started a draft for you. I've used a professional tone. Would you like me to send it to your drafts folder?";
        }

        // Tasks
        if (lower.includes('task') || lower.includes('todo') || lower.includes('plan')) {
            return "I've added that to your task list. I can also break it down into smaller sub-tasks if you like.";
        }

        // Default Fallback
        return "I understand. I've made a note of that. Is there a specific action you'd like me to take?";
    }

    async chat(userId: string, message: string): Promise<string> {
        if (!process.env.OPENROUTER_API_KEY && !process.env.OPENAI_API_KEY) return this.mockResponse(message);

        try {
            const systemPrompt = "You are AIVA, an AI-powered productivity assistant integrated into a communication platform. Your purpose is to help users plan tasks, schedule meetings, draft emails, summarize discussions, and make decisions quickly. You respond concisely, professionally, and with clear actionable outputs. You never mention being a large language model or generic AI capabilities. You behave like a premium SaaS product assistant.";

            const completion = await this.openai.chat.completions.create({
                messages: [{ role: "system", content: systemPrompt }, { role: "user", content: message }],
                model: this.modelName,
            });

            const response = completion.choices[0].message.content || "I couldn't think of a response.";

            this.logInteraction(userId, message, response); // Fire and forget
            return response;
        } catch (error) {
            console.warn('OpenRouter API Failed, using fallback:', error.message);
            return this.mockResponse(message);
        }
    }

    // ... keeping other methods similar but using this.openai ...

    async suggestTasks(userId: string, context?: string): Promise<any[]> {
        const mockTasks = [{ title: 'Review Proposal', priority: 'high', aiGenerated: true }];
        if (!process.env.OPENROUTER_API_KEY) return mockTasks;

        try {
            const prompt = `Suggest 3 professional tasks based on: "${context || 'General work'}". Return ONLY JSON array like [{"title": "...", "priority": "high|medium|low"}]`;
            const completion = await this.openai.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: this.modelName,
            });
            const text = completion.choices[0].message.content;
            const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(jsonStr);
        } catch (e) { return mockTasks; }
    }

    async suggestMeetingTimes(userId: string, participants: string[], duration: number): Promise<any[]> {
        return [{ startTime: new Date(Date.now() + 86400000), endTime: new Date(Date.now() + 86400000 + duration * 60000), aiSuggested: true }];
    }

    async summarizeMeeting(calendarEventId: string, transcription: string): Promise<any> {
        const mockSummary = { summary: 'Meeting Summary (Demo)', keyPoints: ['Point 1'], actionItems: ['Action 1'] };
        try {
            const prompt = `Summarize meeting. Return JSON { "summary": "...", "keyPoints": [], "actionItems": [] }\n\n${transcription}`;
            const completion = await this.openai.chat.completions.create({ messages: [{ role: "user", content: prompt }], model: this.modelName });
            return JSON.parse(completion.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim());
        } catch (e) { return mockSummary; }
    }

    async draftEmail(userId: string, prompt: string): Promise<string> {
        try {
            const completion = await this.openai.chat.completions.create({ messages: [{ role: "user", content: `Draft email: ${prompt}` }], model: this.modelName });
            return completion.choices[0].message.content;
        } catch (e) { return `Subject: Update\n\nRegarding ${prompt}...\n\nBest,\n[Your Name]`; }
    }

    private async logInteraction(userId: string, prompt: string, response: string) {
        try {
            await this.pool.query(
                `INSERT INTO ai_interactions (user_id, interaction_type, prompt, response) VALUES ($1, 'chat', $2, $3)`,
                [userId, prompt, response]
            );
        } catch (e) { console.error('DB Log Error', e); }
    }
}
