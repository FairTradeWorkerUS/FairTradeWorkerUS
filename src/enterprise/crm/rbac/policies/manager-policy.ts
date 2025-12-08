// Enterprise CRM Core - RBAC Policy: Manager
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Manager role policies
 * Access to team resources and reporting
 */
export const MANAGER_POLICIES = `
p, manager, projects, *, team
p, manager, tasks, *, team
p, manager, time_entries, read, team
p, manager, time_entries, approve, team
p, manager, expenses, read, team
p, manager, expenses, approve, team
p, manager, reports, read, team
p, manager, reports, create, own
p, manager, teams, read, own
p, manager, teams, update, own
p, manager, users, read, team
p, manager, analytics, read, team
g, manager, contractor
`;
