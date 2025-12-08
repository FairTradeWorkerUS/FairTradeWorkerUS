// Enterprise CRM Core - RBAC Policy: Project Manager
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Project Manager role policies
 * Access to project and task management
 */
export const PROJECT_MANAGER_POLICIES = `
p, project_manager, projects, *, assigned
p, project_manager, projects, create, account
p, project_manager, tasks, *, assigned
p, project_manager, tasks, create, assigned
p, project_manager, time_entries, read, project
p, project_manager, time_entries, approve, project
p, project_manager, milestones, *, project
p, project_manager, teams, read, project
p, project_manager, reports, read, project
p, project_manager, analytics, read, project
g, project_manager, contractor
`;
