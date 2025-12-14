import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
    constructor(private aiService: AiService) { }

    @Post('suggest-tasks')
    async suggestTasks(@Request() req, @Body() body: { context?: string }) {
        return this.aiService.suggestTasks(req.user.userId, body.context);
    }

    @Post('chat')
    async chat(@Request() req, @Body() body: { message: string }) {
        const response = await this.aiService.chat(req.user.userId, body.message);
        return { response };
    }

    @Post('suggest-meeting-times')
    async suggestMeetingTimes(
        @Request() req,
        @Body() body: { participants: string[]; duration: number }
    ) {
        return this.aiService.suggestMeetingTimes(
            req.user.userId,
            body.participants,
            body.duration
        );
    }

    @Post('summarize-meeting/:eventId')
    async summarizeMeeting(
        @Param('eventId') eventId: string,
        @Body() body: { transcription: string }
    ) {
        return this.aiService.summarizeMeeting(eventId, body.transcription);
    }

    @Post('draft-email')
    async draftEmail(@Request() req, @Body() body: { prompt: string }) {
        const draft = await this.aiService.draftEmail(req.user.userId, body.prompt);
        return { draft };
    }
}
