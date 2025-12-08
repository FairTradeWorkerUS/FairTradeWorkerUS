-- Enterprise CRM - Search Index Table
-- v2.2.0-400K-CRUISE-CONTROL

-- Search index for full-text search
CREATE TABLE IF NOT EXISTS search_index (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  searchable_text TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  indexed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (entity_type, entity_id),
  INDEX idx_search_index_text (searchable_text gin_trgm_ops),
  INDEX idx_search_index_entity (entity_type, entity_id)
);

-- Enable full-text search extension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Function to update search index
CREATE OR REPLACE FUNCTION update_search_index()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO search_index (entity_type, entity_id, searchable_text, metadata, indexed_at)
  VALUES (
    TG_TABLE_NAME,
    NEW.id,
    COALESCE(NEW.name, '') || ' ' || COALESCE(NEW.description, '') || ' ' || COALESCE(NEW.title, ''),
    row_to_json(NEW),
    NOW()
  )
  ON CONFLICT (entity_type, entity_id) 
  DO UPDATE SET
    searchable_text = EXCLUDED.searchable_text,
    metadata = EXCLUDED.metadata,
    indexed_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
