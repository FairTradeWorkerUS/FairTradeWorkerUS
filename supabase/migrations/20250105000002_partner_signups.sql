-- Partner signups table
CREATE TABLE IF NOT EXISTS partner_signups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  message TEXT NOT NULL,
  partnership_type TEXT, -- 'materials', 'insurance', 'real_estate', 'financial', 'other'
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'approved', 'rejected', 'active')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES users(id),
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_partner_signups_status ON partner_signups(status);
CREATE INDEX IF NOT EXISTS idx_partner_signups_created_at ON partner_signups(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_signups_email ON partner_signups(email);




