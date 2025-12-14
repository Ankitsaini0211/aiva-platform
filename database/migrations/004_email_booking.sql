-- Phase 4: Email & Booking
-- Email service and travel booking

-- Internal emails table
CREATE TABLE emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipients JSONB NOT NULL, -- Array of user IDs
    cc JSONB DEFAULT '[]',
    bcc JSONB DEFAULT '[]',
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    attachments JSONB DEFAULT '[]',
    is_draft BOOLEAN DEFAULT false,
    sent_at TIMESTAMP WITH TIME ZONE,
    ai_assisted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_emails_sender ON emails(sender_id);
CREATE INDEX idx_emails_sent_at ON emails(sent_at);

-- Gmail OAuth tokens
CREATE TABLE gmail_oauth_tokens (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    access_token TEXT,
    refresh_token TEXT,
    token_expires_at TIMESTAMP WITH TIME ZONE,
    scope TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Travel bookings
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_type VARCHAR(50), -- 'flight', 'train', 'bus', 'hotel'
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'confirmed', 'cancelled'
    booking_details JSONB NOT NULL,
    departure_date TIMESTAMP WITH TIME ZONE,
    return_date TIMESTAMP WITH TIME ZONE,
    origin VARCHAR(200),
    destination VARCHAR(200),
    total_amount DECIMAL(10, 2),
    currency VARCHAR(10) DEFAULT 'USD',
    confirmation_number VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_type ON bookings(booking_type);
CREATE INDEX idx_bookings_departure ON bookings(departure_date);

-- Email templates (AI-generated)
CREATE TABLE email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    subject VARCHAR(500),
    body TEXT NOT NULL,
    category VARCHAR(100),
    is_ai_generated BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE emails IS 'Internal email system';
COMMENT ON TABLE gmail_oauth_tokens IS 'Gmail OAuth integration tokens';
COMMENT ON TABLE bookings IS 'Travel bookings (flights, trains, buses)';
COMMENT ON TABLE email_templates IS 'Email templates with AI assistance';
