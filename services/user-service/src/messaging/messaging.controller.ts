import { Controller, Get, Post, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateMessageDto } from './dto/message.dto';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class MessagingController {
    constructor(private messagingService: MessagingService) { }

    @Get()
    async getConversations(@Request() req) {
        return this.messagingService.getUserConversations(req.user.userId);
    }

    @Post(':userId')
    async createOrGetConversation(@Request() req, @Param('userId') otherUserId: string) {
        const conversationId = await this.messagingService.getOrCreateConversation(
            req.user.userId,
            otherUserId
        );
        return { conversationId };
    }

    @Get(':id/messages')
    async getMessages(
        @Param('id') conversationId: string,
        @Query('limit') limit?: number
    ) {
        return this.messagingService.getConversationMessages(
            conversationId,
            limit ? parseInt(limit as any) : 50
        );
    }

    @Post(':id/messages')
    async sendMessage(
        @Request() req,
        @Param('id') conversationId: string,
        @Body() messageDto: CreateMessageDto
    ) {
        return this.messagingService.createMessage(
            conversationId,
            req.user.userId,
            messageDto
        );
    }

    @Post(':id/read')
    async markAsRead(@Request() req, @Param('id') conversationId: string) {
        await this.messagingService.markConversationAsRead(conversationId, req.user.userId);
        return { success: true };
    }
}
