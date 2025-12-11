-- Texas-Only Mode Database Views
-- Creates views for Texas-only data filtering
-- No data loss - all tables remain intact

-- View for active Texas territories only
CREATE OR REPLACE VIEW active_territories AS
SELECT * FROM territories 
WHERE state_code = 'TX' AND is_enabled = true;

-- View for feature flags (for future database-driven flags)
CREATE OR REPLACE VIEW feature_flags AS
SELECT 
  'analyticsDashboard' as feature_name, 
  false as is_enabled
UNION ALL
SELECT 'jobPosting', true
UNION ALL
SELECT 'contractorProfiles', true
UNION ALL
SELECT 'payments', true
UNION ALL
SELECT 'messaging', true
UNION ALL
SELECT 'scheduling', true
UNION ALL
SELECT 'documentManager', false
UNION ALL
SELECT 'equipmentInventory', false
UNION ALL
SELECT 'timeTracker', false
UNION ALL
SELECT 'expenseTracker', false
UNION ALL
SELECT 'taxHelper', false
UNION ALL
SELECT 'complianceTracker', false
UNION ALL
SELECT 'qualityAssurance', false
UNION ALL
SELECT 'communityForum', false
UNION ALL
SELECT 'referralProgram', false
UNION ALL
SELECT 'loyaltyProgram', false
UNION ALL
SELECT 'contractorNetwork', false
UNION ALL
SELECT 'trainingAcademy', false
UNION ALL
SELECT 'jobScopeAPI', true
UNION ALL
SELECT 'instantQuoteAPI', true
UNION ALL
SELECT 'contractorMatchAPI', false
UNION ALL
SELECT 'demandHeatmapAPI', false
UNION ALL
SELECT 'premiumAPIs', false
UNION ALL
SELECT 'mobileApp', false
UNION ALL
SELECT 'territoryOperators', false
UNION ALL
SELECT 'multiTerritoryManagement', false;

-- View for Texas-only jobs
CREATE OR REPLACE VIEW texas_jobs AS
SELECT j.* 
FROM jobs j
INNER JOIN territories t ON j.territory_id = t.id
WHERE t.state_code = 'TX' AND j.status IN ('posted', 'bidding', 'in_progress');

-- View for Texas-only contractors
CREATE OR REPLACE VIEW texas_contractors AS
SELECT c.* 
FROM contractors c
INNER JOIN territories t ON c.territory_id = t.id
WHERE t.state_code = 'TX' AND c.is_active = true;

-- Grant permissions (adjust as needed for your setup)
-- GRANT SELECT ON active_territories TO authenticated;
-- GRANT SELECT ON feature_flags TO authenticated;
-- GRANT SELECT ON texas_jobs TO authenticated;
-- GRANT SELECT ON texas_contractors TO authenticated;

