import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DatabaseService } from '../database/database.service';
import { CreateMessageDto, ConversationDto, MessageDto } from './dto/message.dto';

@Injectable()
export class MessagingService {
    private pool: Pool;

    constructor(private databaseService: DatabaseService) {
        this.pool = this.databaseService.getPool();
    }

    async getOrCreateConversation(userId: string, otherUserId: string): Promise<string> {
        const result = await this.pool.query(
            'SELECT get_or_create_conversation($1, $2) as conversation_id',
            [userId, otherUserId]
        );
        return result.rows[0].conversation_id;
    }

    async getUserConversations(userId: string): Promise<ConversationDto[]> {
        const query = `
      SELECT 
        c.id,
        c.participant1_id,
        c.participant2_id,
        c.created_at,
        c.updated_at,
        CASE 
          WHEN c.participant1_id = $1 THEN u2.id
          ELSE u1.id
        END as other_user_id,
        CASE 
          WHEN c.participant1_id = $1 THEN u2.first_name
          ELSE u1.first_name
        END as other_user_first_name,
        CASE 
          WHEN c.participant1_id = $1 THEN u2.last_name
          ELSE u1.last_name
        END as other_user_last_name,
        CASE 
          WHEN c.participant1_id = $1 THEN u2.email
          ELSE u1.email
        END as other_user_email,
        CASE 
          WHEN c.participant1_id = $1 THEN u2.avatar_url
          ELSE u1.avatar_url
        END as other_user_avatar,
        (
          SELECT COUNT(*)
          FROM messages m
          LEFT JOIN message_reads mr ON m.conversation_id = mr.conversation_id AND mr.user_id = $1
          WHERE m.conversation_id = c.id
            AND m.sender_id != $1
            AND (mr.last_read_message_id IS NULL OR m.created_at > (SELECT created_at FROM messages WHERE id = mr.last_read_message_id))
        ) as unread_count
      FROM conversations c
      JOIN users u1 ON c.participant1_id = u1.id
      JOIN users u2 ON c.participant2_id = u2.id
      WHERE c.participant1_id = $1 OR c.participant2_id = $1
      ORDER BY c.updated_at DESC
    `;

        const result = await this.pool.query(query, [userId]);

        return result.rows.map(row => ({
            id: row.id,
            participant1Id: row.participant1_id,
            participant2Id: row.participant2_id,
            otherUser: {
                id: row.other_user_id,
                firstName: row.other_user_first_name,
                lastName: row.other_user_last_name,
                email: row.other_user_email,
                avatarUrl: row.other_user_avatar,
            },
            unreadCount: parseInt(row.unread_count),
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        }));
    }

    async getConversationMessages(conversationId: string, limit = 50): Promise<MessageDto[]> {
        const query = `
      SELECT id, conversation_id, sender_id, content, message_type, metadata, created_at
      FROM messages
      WHERE conversation_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;

        const result = await this.pool.query(query, [conversationId, limit]);

        return result.rows.reverse().map(row => ({
            id: row.id,
            conversationId: row.conversation_id,
            senderId: row.sender_id,
            content: row.content,
            messageType: row.message_type,
            metadata: row.metadata,
            createdAt: row.created_at,
        }));
    }

    async createMessage(
        conversationId: string,
        senderId: string,
        messageDto: CreateMessageDto
    ): Promise<MessageDto> {
        const query = `
      INSERT INTO messages (conversation_id, sender_id, content, message_type, metadata)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, conversation_id, sender_id, content, message_type, metadata, created_at
    `;

        const result = await this.pool.query(query, [
            conversationId,
            senderId,
            messageDto.content,
            messageDto.messageType,
            JSON.stringify(messageDto.metadata || {}),
        ]);

        const row = result.rows[0];
        return {
            id: row.id,
            conversationId: row.conversation_id,
            senderId: row.sender_id,
            content: row.content,
            messageType: row.message_type,
            metadata: row.metadata,
            createdAt: row.created_at,
        };
    }

    async markConversationAsRead(conversationId: string, userId: string): Promise<void> {
        // Get the latest message in this conversation
        const latestMessage = await this.pool.query(
            'SELECT id, created_at FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 1',
            [conversationId]
        );

        if (latestMessage.rows.length > 0) {
            await this.pool.query(
                `INSERT INTO message_reads (conversation_id, user_id, last_read_message_id, last_read_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (conversation_id, user_id)
         DO UPDATE SET last_read_message_id = $3, last_read_at = $4`,
                [conversationId, userId, latestMessage.rows[0].id, latestMessage.rows[0].created_at]
            );
        }
    }
}
