-- CRM-Forged C05: Calendar double-booking prevention
-- EXCLUDE constraint prevents overlapping time slots

-- Create calendar_slots table with time range exclusion
CREATE TABLE IF NOT EXISTS calendar_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contractor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  appointment_id UUID, -- References appointments if booked
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'available', -- available, booked, blocked
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- CRM-Forged C05: Prevent overlapping slots for same contractor
  CONSTRAINT no_overlapping_slots EXCLUDE USING gist (
    contractor_id WITH =,
    tstzrange(start_time, end_time) WITH &&
  )
);

CREATE INDEX IF NOT EXISTS idx_calendar_slots_contractor ON calendar_slots(contractor_id, start_time);
CREATE INDEX IF NOT EXISTS idx_calendar_slots_appointment ON calendar_slots(appointment_id) WHERE appointment_id IS NOT NULL;

-- Function to check and book slot atomically
CREATE OR REPLACE FUNCTION book_calendar_slot(
  p_contractor_id UUID,
  p_start_time TIMESTAMP WITH TIME ZONE,
  p_end_time TIMESTAMP WITH TIME ZONE,
  p_appointment_id UUID
) RETURNS TABLE(success BOOLEAN, slot_id UUID, conflict_slots UUID[]) AS $$
DECLARE
  v_slot_id UUID;
  v_conflicts UUID[];
BEGIN
  -- Check for conflicts
  SELECT array_agg(id) INTO v_conflicts
  FROM calendar_slots
  WHERE contractor_id = p_contractor_id
    AND status = 'available'
    AND tstzrange(start_time, end_time) && tstzrange(p_start_time, p_end_time);

  -- If conflicts exist, return them
  IF v_conflicts IS NOT NULL AND array_length(v_conflicts, 1) > 0 THEN
    RETURN QUERY SELECT false, NULL::UUID, v_conflicts;
    RETURN;
  END IF;

  -- Insert slot (EXCLUDE constraint will catch race conditions)
  INSERT INTO calendar_slots (contractor_id, appointment_id, start_time, end_time, status)
  VALUES (p_contractor_id, p_appointment_id, p_start_time, p_end_time, 'booked')
  RETURNING id INTO v_slot_id;

  RETURN QUERY SELECT true, v_slot_id, ARRAY[]::UUID[];
EXCEPTION
  WHEN unique_violation THEN
    -- Race condition detected - return conflicts
    SELECT array_agg(id) INTO v_conflicts
    FROM calendar_slots
    WHERE contractor_id = p_contractor_id
      AND tstzrange(start_time, end_time) && tstzrange(p_start_time, p_end_time);
    
    RETURN QUERY SELECT false, NULL::UUID, COALESCE(v_conflicts, ARRAY[]::UUID[]);
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE calendar_slots IS 'CRM-Forged C05: Calendar slots with double-booking prevention';
COMMENT ON CONSTRAINT no_overlapping_slots ON calendar_slots IS 'Prevents overlapping time slots for the same contractor using GiST exclusion';
