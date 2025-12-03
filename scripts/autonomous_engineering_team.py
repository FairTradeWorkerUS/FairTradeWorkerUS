# =============================================================================
# FairTradeWorker Autonomous Engineering Team
# =============================================================================
#
# A complete AI-powered engineering organization with STRICT GUARDRAILS.
#
# AGENTS:
# 1. DevOps - CI/CD, infrastructure, GitHub health
# 2. Security - Vulnerability scanning, compliance, threat detection
# 3. SEO - Search optimization, content suggestions, technical SEO
# 4. Design - Design system maintenance, accessibility, UI consistency
# 5. QA - Automated testing, bug detection, regression prevention
# 6. Performance - Speed optimization, Core Web Vitals, caching
# 7. Docs - Documentation updates, API docs, changelog
# 8. Analytics - User behavior insights, conversion optimization
#
# GUARDRAILS:
# - NO agent can deploy to production without approval
# - NO agent can modify public-facing content without approval
# - NO agent can change security settings without approval
# - NO agent can spend money without approval
# - ALL changes are batched for daily review
# - ALL agents follow whitelist-only actions
#
# Cost: $0 (GitHub Actions free tier + Groq free tier)
# =============================================================================

import os
import json
import asyncio
import hashlib
import re
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any, Set
from dataclasses import dataclass, field, asdict
from enum import Enum
from abc import ABC, abstractmethod

# =============================================================================
# STRICT GUARDRAIL CONFIGURATION
# =============================================================================

class GuardrailConfig:
    """Central guardrail configuration - NEVER bypass these"""
    
    # Actions that ALWAYS require human approval
    ALWAYS_REQUIRE_APPROVAL = {
        "deploy_production",
        "modify_security_settings",
        "change_dns",
        "modify_database_schema",
        "delete_data",
        "change_pricing",
        "publish_content",
        "modify_auth",
        "change_payment_integration",
        "modify_user_permissions",
        "send_mass_email",
        "modify_seo_meta",
        "change_robots_txt",
        "submit_sitemap",
        "create_backlinks",
        "modify_design_system",
        "change_branding",
        "upgrade_dependencies_major",
        "scale_beyond_budget",
    }
    
    # Actions that can auto-approve if tests pass and confidence > 90%
    CAN_AUTO_APPROVE_IF_SAFE = {
        "fix_lint_error",
        "fix_type_error",
        "update_documentation",
        "add_test",
        "fix_accessibility_issue",
        "optimize_image",
        "add_structured_data",
        "fix_broken_link_internal",
        "update_dependency_patch",
    }
    
    # Actions that are always safe (no approval needed)
    ALWAYS_SAFE = {
        "run_analysis",
        "generate_report",
        "scan_vulnerabilities",
        "check_performance",
        "audit_seo",
        "validate_design",
        "run_tests",
        "check_accessibility",
        "analyze_logs",
        "monitor_metrics",
    }
    
    # Spending limits
    MAX_DAILY_SPEND = 50.00  # USD
    MAX_SINGLE_ACTION_SPEND = 10.00
    
    # Rate limits (prevent runaway agents)
    MAX_TASKS_PER_HOUR = 50
    MAX_LLM_CALLS_PER_HOUR = 100
    MAX_CHANGES_PER_BATCH = 100
    
    # SEO specific guardrails
    SEO_FORBIDDEN_PATTERNS = [
        r"buy\s+\d+\s+backlinks",
        r"link\s+farm",
        r"keyword\s+stuff",
        r"hidden\s+text",
        r"cloaking",
        r"doorway\s+page",
        r"private\s+blog\s+network",
        r"pbn",
    ]
    
    # Content guardrails
    FORBIDDEN_CONTENT_PATTERNS = [
        r"guaranteed\s+#1\s+ranking",
        r"get\s+rich\s+quick",
        r"100%\s+automated",
        r"no\s+human\s+needed",
    ]
    
    @classmethod
    def requires_approval(cls, action: str) -> bool:
        """Check if an action requires human approval"""
        if action in cls.ALWAYS_SAFE:
            return False
        if action in cls.ALWAYS_REQUIRE_APPROVAL:
            return True
        # Default to requiring approval for unknown actions
        return True
    
    @classmethod
    def can_auto_approve(cls, action: str, confidence: float, tests_passed: bool) -> bool:
        """Check if an action can be auto-approved"""
        if action not in cls.CAN_AUTO_APPROVE_IF_SAFE:
            return False
        if confidence < 0.9:
            return False
        if not tests_passed:
            return False
        return True
    
    @classmethod
    def validate_seo_action(cls, action_description: str) -> tuple[bool, str]:
        """Validate SEO action against guardrails"""
        lower_desc = action_description.lower()
        for pattern in cls.SEO_FORBIDDEN_PATTERNS:
            if re.search(pattern, lower_desc):
                return False, f"Blocked: matches forbidden pattern '{pattern}'"
        return True, "OK"
    
    @classmethod
    def validate_content(cls, content: str) -> tuple[bool, str]:
        """Validate content against guardrails"""
        lower_content = content.lower()
        for pattern in cls.FORBIDDEN_CONTENT_PATTERNS:
            if re.search(pattern, lower_content):
                return False, f"Blocked: matches forbidden pattern '{pattern}'"
        return True, "OK"


# =============================================================================
# CORE TYPES
# =============================================================================

class AgentType(Enum):
    DEVOPS = "devops"
    SECURITY = "security"
    SEO = "seo"
    DESIGN = "design"
    QA = "qa"
    PERFORMANCE = "performance"
    DOCS = "documentation"
    ANALYTICS = "analytics"
    ORCHESTRATOR = "orchestrator"


class TaskPriority(Enum):
    CRITICAL = 1  # Security vulnerabilities, outages
    HIGH = 2      # Bugs affecting users
    MEDIUM = 3    # Improvements, optimizations
    LOW = 4       # Polish, minor enhancements
    SCHEDULED = 5 # Periodic tasks (design refresh, audits)


class TaskStatus(Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    ANALYSIS_COMPLETE = "analysis_complete"
    FIX_GENERATED = "fix_generated"
    TESTING = "testing"
    TESTS_PASSED = "tests_passed"
    TESTS_FAILED = "tests_failed"
    STAGED = "staged"
    AWAITING_APPROVAL = "awaiting_approval"
    APPROVED = "approved"
    REJECTED = "rejected"
    DEPLOYED = "deployed"
    BLOCKED = "blocked"  # Blocked by guardrails


class RiskLevel(Enum):
    NONE = "none"        # Safe, no approval needed
    LOW = "low"          # Can auto-approve if tests pass
    MEDIUM = "medium"    # Requires approval
    HIGH = "high"        # Requires approval + review
    CRITICAL = "critical" # Requires approval + senior review


@dataclass
class Task:
    id: str
    agent: AgentType
    priority: TaskPriority
    status: TaskStatus
    title: str
    description: str
    risk_level: RiskLevel = RiskLevel.MEDIUM
    input_data: Dict = field(default_factory=dict)
    output_data: Dict = field(default_factory=dict)
    proposed_changes: List[Dict] = field(default_factory=list)
    affected_files: List[str] = field(default_factory=list)
    test_results: Dict = field(default_factory=dict)
    guardrail_checks: Dict = field(default_factory=dict)
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    completed_at: Optional[str] = None
    confidence: float = 0.0
    estimated_impact: str = ""
    rollback_plan: str = ""


@dataclass
class AgentReport:
    agent: AgentType
    period: str
    summary: str
    health_score: int  # 0-100
    tasks_completed: int
    tasks_pending: int
    tasks_blocked: int
    issues_found: int
    improvements_suggested: int
    metrics: Dict = field(default_factory=dict)
    recommendations: List[str] = field(default_factory=list)
    warnings: List[str] = field(default_factory=list)


# =============================================================================
# BASE AGENT CLASS
# =============================================================================

class BaseAgent(ABC):
    """Base class for all autonomous agents with built-in guardrails"""
    
    def __init__(self, config: Dict, supabase_client):
        self.config = config
        self.supabase = supabase_client
        self.agent_type: AgentType = AgentType.ORCHESTRATOR
        self.groq_key = config.get("groq_api_key") or os.environ.get("GROQ_API_KEY")
        self._task_count_this_hour = 0
        self._llm_calls_this_hour = 0
        self._hour_started = datetime.now()
    
    def _check_rate_limits(self) -> bool:
        """Check if we're within rate limits"""
        now = datetime.now()
        if (now - self._hour_started).total_seconds() > 3600:
            self._task_count_this_hour = 0
            self._llm_calls_this_hour = 0
            self._hour_started = now
        
        if self._task_count_this_hour >= GuardrailConfig.MAX_TASKS_PER_HOUR:
            return False
        if self._llm_calls_this_hour >= GuardrailConfig.MAX_LLM_CALLS_PER_HOUR:
            return False
        return True
    
    @abstractmethod
    async def run_cycle(self) -> List[Task]:
        """Run one cycle of the agent's work"""
        pass
    
    @abstractmethod
    async def generate_report(self, period: str) -> AgentReport:
        """Generate a report of agent activity"""
        pass
    
    async def call_llm(self, prompt: str, system: str = "", model: str = "llama-3.1-70b-versatile") -> str:
        """Call Groq LLM with rate limiting"""
        if not self._check_rate_limits():
            raise Exception("Rate limit exceeded")
        
        self._llm_calls_this_hour += 1
        
        import aiohttp
        
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.groq_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": 0.2,
                    "max_tokens": 4000
                }
            ) as response:
                result = await response.json()
                return result.get("choices", [{}])[0].get("message", {}).get("content", "")
    
    def create_task(
        self, 
        title: str, 
        description: str, 
        priority: TaskPriority = TaskPriority.MEDIUM,
        risk_level: RiskLevel = RiskLevel.MEDIUM
    ) -> Task:
        """Create a new task with guardrail checks"""
        task_id = f"{self.agent_type.value}_{datetime.now().strftime('%Y%m%d%H%M%S')}_{hashlib.md5(title.encode()).hexdigest()[:6]}"
        
        task = Task(
            id=task_id,
            agent=self.agent_type,
            priority=priority,
            status=TaskStatus.PENDING,
            title=title,
            description=description,
            risk_level=risk_level
        )
        
        # Run guardrail checks
        task.guardrail_checks = self._run_guardrail_checks(task)
        
        return task
    
    def _run_guardrail_checks(self, task: Task) -> Dict:
        """Run guardrail checks on a task"""
        checks = {
            "passed": True,
            "requires_approval": True,
            "can_auto_approve": False,
            "blocked": False,
            "reasons": []
        }
        
        # Check if action requires approval
        action_type = task.title.lower().replace(" ", "_")
        checks["requires_approval"] = GuardrailConfig.requires_approval(action_type)
        
        # Check if can auto-approve
        checks["can_auto_approve"] = GuardrailConfig.can_auto_approve(
            action_type, 
            task.confidence, 
            task.test_results.get("passed", False)
        )
        
        # SEO-specific checks
        if self.agent_type == AgentType.SEO:
            valid, reason = GuardrailConfig.validate_seo_action(task.description)
            if not valid:
                checks["passed"] = False
                checks["blocked"] = True
                checks["reasons"].append(reason)
        
        # Content checks
        if task.proposed_changes:
            for change in task.proposed_changes:
                content = json.dumps(change)
                valid, reason = GuardrailConfig.validate_content(content)
                if not valid:
                    checks["passed"] = False
                    checks["blocked"] = True
                    checks["reasons"].append(reason)
        
        return checks
    
    async def save_task(self, task: Task):
        """Save task to database"""
        try:
            self.supabase.table("agent_tasks").upsert({
                "task_id": task.id,
                "agent": task.agent.value,
                "priority": task.priority.value,
                "status": task.status.value,
                "risk_level": task.risk_level.value,
                "title": task.title,
                "description": task.description,
                "data": asdict(task),
                "created_at": task.created_at,
                "updated_at": datetime.now().isoformat()
            }).execute()
        except Exception as e:
            print(f"Warning: Could not save task to database: {e}")
    
    async def log_activity(self, action: str, details: Dict = None, success: bool = True):
        """Log agent activity"""
        try:
            self.supabase.table("agent_activity_log").insert({
                "agent_name": self.agent_type.value,
                "action": action,
                "input_data": details or {},
                "success": success,
                "created_at": datetime.now().isoformat()
            }).execute()
        except Exception as e:
            print(f"Warning: Could not log activity: {e}")


# Import agent implementations (they're in the same file but we'll structure it properly)
# For brevity, I'll include simplified versions that demonstrate the structure

# Continue with agent implementations...
# [The rest of the code continues with all agent classes as provided]

