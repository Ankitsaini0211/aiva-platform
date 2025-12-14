-- Phase 5: Voice & Analytics
-- Speech-to-text and platform analytics

-- Voice commands log
CREATE TABLE voice_commands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    audio_file_path VARCHAR(500),
    transcription TEXT,
    command_intent VARCHAR(200),
    command_result JSONB,
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_voice_commands_user ON voice_commands(user_id);
CREATE INDEX idx_voice_commands_intent ON voice_commands(command_intent);

-- Platform analytics
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    event_type VARCHAR(100) NOT NULL,
    event_category VARCHAR(100),
    event_data JSONB DEFAULT '{}',
    session_id VARCHAR(200),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX idx_analytics_events_user ON analytics_events(user_id);

-- User activity summary
CREATE TABLE user_activity_summary (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total_messages_sent INTEGER DEFAULT 0,
    total_calls_made INTEGER DEFAULT 0,
    total_tasks_completed INTEGER DEFAULT 0,
    total_emails_sent INTEGER DEFAULT 0,
    last_active_at TIMESTAMP WITH TIME ZONE,
    streak_days INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Error logs for monitoring
CREATE TABLE error_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_name VARCHAR(100),
    error_type VARCHAR(200),
    error_message TEXT,
    stack_trace TEXT,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    request_data JSONB,
    severity VARCHAR(20) DEFAULT 'error', -- 'warning', 'error', 'critical'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_error_logs_severity ON error_logs(severity);
CREATE INDEX idx_error_logs_created_at ON error_logs(created_at);
CREATE INDEX idx_error_logs_service ON error_logs(service_name);

COMMENT ON TABLE voice_commands IS 'Voice command history and transcriptions';
COMMENT ON TABLE analytics_events IS 'Platform usage analytics';
COMMENT ON TABLE user_activity_summary IS 'Aggregated user activity metrics';
COMMENT ON TABLE error_logs IS 'System error logging for monitoring';
