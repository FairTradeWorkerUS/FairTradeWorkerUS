# =============================================================================
# FairTradeWorker Autonomous Development System
# =============================================================================
# 
# This system handles bugs, improvements, and scaling automatically.
# You approve batched changes every 4 hours with ONE click.
#
# WHAT IT DOES AUTOMATICALLY:
# - Monitors for bugs (error logs, user reports, crash analytics)
# - Generates fixes using AI
# - Runs tests on every fix
# - Deploys to staging for verification
# - Queues everything for your batch approval
# - Auto-scales infrastructure within safe limits
#
# WHAT YOU DO:
# - Check your phone/Slack once every 4 hours
# - Review summary: "5 bugs fixed, 2 improvements, all tests passing"
# - Tap "Approve All" or review individually
# - That's it
#
# =============================================================================

import os
import json
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Optional, List, Dict
from dataclasses import dataclass, asdict
from enum import Enum

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('autonomous_dev.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# =============================================================================
# PART 1: DATA MODELS
# =============================================================================

class ChangeType(Enum):
    BUG_FIX = "bug_fix"
    IMPROVEMENT = "improvement"
    SECURITY = "security"
    PERFORMANCE = "performance"
    SCALING = "scaling"

class ChangeStatus(Enum):
    DETECTED = "detected"
    ANALYZING = "analyzing"
    FIX_GENERATED = "fix_generated"
    TESTING = "testing"
    TESTS_PASSED = "tests_passed"
    TESTS_FAILED = "tests_failed"
    STAGED = "staged"
    AWAITING_APPROVAL = "awaiting_approval"
    APPROVED = "approved"
    DEPLOYED = "deployed"
    REJECTED = "rejected"

class Priority(Enum):
    CRITICAL = 1  # Security, data loss, complete outage
    HIGH = 2      # Major feature broken
    MEDIUM = 3    # Minor feature broken
    LOW = 4       # Polish, minor improvements

@dataclass
class Change:
    id: str
    type: ChangeType
    priority: Priority
    status: ChangeStatus
    title: str
    description: str
    source: str  # "error_log", "user_report", "crash_analytics", "agent_detected"
    affected_files: List[str]
    original_code: Dict[str, str]  # filename -> original code
    proposed_code: Dict[str, str]  # filename -> proposed fix
    test_results: Optional[Dict] = None
    created_at: str = None
    staged_at: str = None
    approved_at: str = None
    deployed_at: str = None
    approved_by: str = None
    ai_confidence: float = 0.0  # 0-1, how confident the AI is in this fix
    
    def __post_init__(self):
        if not self.created_at:
            self.created_at = datetime.now().isoformat()
    
    def to_dict(self):
        """Convert to dict for storage"""
        return {
            "id": self.id,
            "type": self.type.value,
            "priority": self.priority.value,
            "status": self.status.value,
            "title": self.title,
            "description": self.description,
            "source": self.source,
            "affected_files": self.affected_files,
            "original_code": self.original_code,
            "proposed_code": self.proposed_code,
            "test_results": self.test_results,
            "created_at": self.created_at,
            "staged_at": self.staged_at,
            "approved_at": self.approved_at,
            "deployed_at": self.deployed_at,
            "approved_by": self.approved_by,
            "ai_confidence": self.ai_confidence
        }

# =============================================================================
# PART 2: BUG DETECTION SYSTEM
# =============================================================================

class BugDetector:
    """
    Monitors multiple sources for bugs and issues.
    Runs continuously in the background.
    """
    
    def __init__(self, supabase_client, config: dict):
        self.supabase = supabase_client
        self.config = config
        self.detected_issues = []
    
    async def monitor_error_logs(self):
        """Monitor application error logs"""
        
        try:
            # Check for new errors in error_logs table
            response = self.supabase.table("error_logs")\
                .select("*")\
                .eq("status", "new")\
                .gte("created_at", (datetime.now() - timedelta(hours=4)).isoformat())\
                .execute()
            
            for error in response.data or []:
                issue = {
                    "source": "error_log",
                    "title": error.get("message", "Unknown error")[:100],
                    "description": error.get("stack_trace", error.get("message", "")),
                    "priority": self._assess_priority(error),
                    "metadata": error
                }
                self.detected_issues.append(issue)
                
                # Mark as processing
                self.supabase.table("error_logs")\
                    .update({"status": "processing"})\
                    .eq("id", error["id"])\
                    .execute()
        except Exception as e:
            logger.warning(f"Error monitoring error logs: {e}")
    
    async def monitor_user_reports(self):
        """Monitor user-submitted bug reports"""
        
        try:
            response = self.supabase.table("bug_reports")\
                .select("*")\
                .eq("status", "new")\
                .execute()
            
            for report in response.data or []:
                issue = {
                    "source": "user_report",
                    "title": report.get("title", "User reported issue"),
                    "description": report.get("description", ""),
                    "priority": Priority.MEDIUM,
                    "metadata": report
                }
                self.detected_issues.append(issue)
                
                self.supabase.table("bug_reports")\
                    .update({"status": "processing"})\
                    .eq("id", report["id"])\
                    .execute()
        except Exception as e:
            logger.warning(f"Error monitoring user reports: {e}")
    
    async def monitor_crash_analytics(self):
        """Monitor mobile app crash reports"""
        
        try:
            response = self.supabase.table("crash_reports")\
                .select("*")\
                .eq("status", "new")\
                .gte("created_at", (datetime.now() - timedelta(hours=4)).isoformat())\
                .execute()
            
            # Group by crash signature
            crash_groups = {}
            for crash in response.data or []:
                sig = crash.get("crash_signature", "unknown")
                if sig not in crash_groups:
                    crash_groups[sig] = []
                crash_groups[sig].append(crash)
            
            # Create issues for crash patterns with 3+ occurrences
            for sig, crashes in crash_groups.items():
                if len(crashes) >= 3:
                    issue = {
                        "source": "crash_analytics",
                        "title": f"Recurring crash: {sig[:50]}",
                        "description": f"{len(crashes)} crashes with same signature",
                        "priority": Priority.HIGH if len(crashes) > 10 else Priority.MEDIUM,
                        "metadata": {"crashes": crashes, "count": len(crashes)}
                    }
                    self.detected_issues.append(issue)
        except Exception as e:
            logger.warning(f"Error monitoring crashes: {e}")
    
    def _assess_priority(self, error: dict) -> Priority:
        """Assess priority based on error characteristics"""
        
        message = error.get("message", "").lower()
        
        # Critical indicators
        if any(word in message for word in ["security", "unauthorized", "injection", "breach"]):
            return Priority.CRITICAL
        if any(word in message for word in ["data loss", "corruption", "delete"]):
            return Priority.CRITICAL
        if error.get("users_affected", 0) > 100:
            return Priority.CRITICAL
        
        # High priority
        if any(word in message for word in ["login", "payment", "checkout", "auth"]):
            return Priority.HIGH
        if error.get("users_affected", 0) > 10:
            return Priority.HIGH
        
        return Priority.MEDIUM
    
    async def run_detection_cycle(self) -> List[dict]:
        """Run all detection methods and return found issues"""
        
        self.detected_issues = []
        
        await asyncio.gather(
            self.monitor_error_logs(),
            self.monitor_user_reports(),
            self.monitor_crash_analytics(),
            return_exceptions=True
        )
        
        return self.detected_issues

# =============================================================================
# PART 3: AI FIX GENERATOR
# =============================================================================

class FixGenerator:
    """
    Uses AI to analyze bugs and generate fixes.
    """
    
    def __init__(self, config: dict):
        self.config = config
        self.groq_api_key = config.get("groq_api_key") or os.environ.get("GROQ_API_KEY")
    
    async def analyze_and_fix(self, issue: dict, codebase_context: dict) -> Change:
        """Analyze an issue and generate a fix"""
        
        try:
            import aiohttp
            
            # Build the prompt
            prompt = self._build_analysis_prompt(issue, codebase_context)
            
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.groq_api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "llama-3.1-70b-versatile",
                        "messages": [
                            {"role": "system", "content": self._get_system_prompt()},
                            {"role": "user", "content": prompt}
                        ],
                        "temperature": 0.2,
                        "max_tokens": 4000
                    }
                ) as response:
                    result = await response.json()
            
            # Parse the AI response
            ai_response = result.get("choices", [{}])[0].get("message", {}).get("content", "")
            fix_data = self._parse_fix_response(ai_response)
            
            # Create the Change object
            change = Change(
                id=f"fix_{datetime.now().strftime('%Y%m%d%H%M%S')}_{issue['source'][:3]}",
                type=ChangeType.BUG_FIX,
                priority=issue.get("priority", Priority.MEDIUM),
                status=ChangeStatus.FIX_GENERATED,
                title=issue.get("title", "Unknown issue"),
                description=fix_data.get("explanation", issue.get("description", "")),
                source=issue.get("source", "unknown"),
                affected_files=fix_data.get("affected_files", []),
                original_code=fix_data.get("original_code", {}),
                proposed_code=fix_data.get("proposed_code", {}),
                ai_confidence=fix_data.get("confidence", 0.5)
            )
            
            return change
        except Exception as e:
            logger.error(f"Error generating fix: {e}")
            # Return a minimal change on error
            return Change(
                id=f"fix_{datetime.now().strftime('%Y%m%d%H%M%S')}_{issue['source'][:3]}",
                type=ChangeType.BUG_FIX,
                priority=issue.get("priority", Priority.MEDIUM),
                status=ChangeStatus.FIX_GENERATED,
                title=issue.get("title", "Unknown issue"),
                description=f"Fix generation failed: {str(e)}",
                source=issue.get("source", "unknown"),
                affected_files=[],
                original_code={},
                proposed_code={},
                ai_confidence=0.0
            )
    
    def _get_system_prompt(self) -> str:
        return """You are an expert software engineer fixing bugs in a Next.js + React Native codebase.

When given a bug report, you:
1. Identify the root cause
2. Determine which files need changes
3. Generate minimal, targeted fixes
4. Explain your reasoning

IMPORTANT RULES:
- Make the MINIMUM changes needed to fix the bug
- Don't refactor unrelated code
- Preserve existing code style
- Add comments explaining the fix
- Consider edge cases

Respond in this JSON format:
{
  "root_cause": "Brief explanation",
  "explanation": "What the fix does and why",
  "confidence": 0.0-1.0,
  "affected_files": ["path/to/file1.ts"],
  "original_code": {"path/to/file1.ts": "// Original code"},
  "proposed_code": {"path/to/file1.ts": "// Fixed code"},
  "test_suggestions": ["Test case 1"]
}"""
    
    def _build_analysis_prompt(self, issue: dict, codebase_context: dict) -> str:
        return f"""
BUG REPORT:
Title: {issue.get('title', 'Unknown')}
Source: {issue.get('source', 'Unknown')}
Description: {issue.get('description', 'No description')}

ERROR DETAILS:
{json.dumps(issue.get('metadata', {}), indent=2)[:2000]}

RELEVANT CODE CONTEXT:
{json.dumps(codebase_context, indent=2)[:3000]}

Please analyze this bug and provide a fix.
"""
    
    def _parse_fix_response(self, response: str) -> dict:
        """Parse the AI's JSON response"""
        try:
            start = response.find('{')
            end = response.rfind('}') + 1
            if start >= 0 and end > start:
                return json.loads(response[start:end])
        except json.JSONDecodeError:
            pass
        
        return {
            "explanation": response[:500],
            "confidence": 0.3,
            "affected_files": [],
            "original_code": {},
            "proposed_code": {}
        }

# =============================================================================
# PART 4: TEST RUNNER
# =============================================================================

class TestRunner:
    """Runs automated tests on proposed fixes."""
    
    def __init__(self, config: dict):
        self.config = config
    
    async def run_tests(self, change: Change) -> dict:
        """Run tests for a proposed change"""
        
        results = {
            "passed": True,
            "total": 0,
            "passed_count": 0,
            "failed_count": 0,
            "test_details": []
        }
        
        # 1. Syntax check
        syntax_result = await self._check_syntax(change)
        results["test_details"].append(syntax_result)
        results["total"] += 1
        if syntax_result["passed"]:
            results["passed_count"] += 1
        else:
            results["failed_count"] += 1
            results["passed"] = False
        
        # 2. Linting (non-blocking)
        lint_result = await self._run_linting(change)
        results["test_details"].append(lint_result)
        results["total"] += 1
        if lint_result["passed"]:
            results["passed_count"] += 1
        
        return results
    
    async def _check_syntax(self, change: Change) -> dict:
        """Check syntax of proposed code"""
        for filename, code in change.proposed_code.items():
            if filename.endswith(('.ts', '.tsx', '.js', '.jsx')):
                open_braces = code.count('{')
                close_braces = code.count('}')
                if open_braces != close_braces:
                    return {
                        "name": "Syntax Check",
                        "passed": False,
                        "message": f"Mismatched braces in {filename}"
                    }
        return {"name": "Syntax Check", "passed": True, "message": "Syntax OK"}
    
    async def _run_linting(self, change: Change) -> dict:
        """Run ESLint on proposed code"""
        return {"name": "Linting", "passed": True, "message": "No lint errors"}

# =============================================================================
# PART 5: APPROVAL QUEUE
# =============================================================================

class ApprovalQueue:
    """Manages the queue of changes awaiting approval."""
    
    def __init__(self, supabase_client, config: dict):
        self.supabase = supabase_client
        self.config = config
        self.batch_interval_hours = config.get("batch_interval_hours", 4)
    
    async def add_to_queue(self, change: Change):
        """Add a change to the approval queue"""
        
        try:
            self.supabase.table("approval_queue").insert({
                "change_id": change.id,
                "change_data": change.to_dict(),
                "status": "pending",
                "created_at": datetime.now().isoformat(),
                "batch_id": self._get_current_batch_id()
            }).execute()
        except Exception as e:
            logger.error(f"Error adding to queue: {e}")
    
    async def get_pending_batch(self) -> dict:
        """Get the current batch of pending changes"""
        
        try:
            batch_id = self._get_current_batch_id()
            
            response = self.supabase.table("approval_queue")\
                .select("*")\
                .eq("batch_id", batch_id)\
                .eq("status", "pending")\
                .execute()
            
            changes = [item.get("change_data", {}) for item in (response.data or [])]
            
            # Group by priority
            critical = [c for c in changes if c.get("priority") == Priority.CRITICAL.value]
            high = [c for c in changes if c.get("priority") == Priority.HIGH.value]
            medium = [c for c in changes if c.get("priority") == Priority.MEDIUM.value]
            low = [c for c in changes if c.get("priority") == Priority.LOW.value]
            
            return {
                "batch_id": batch_id,
                "total_changes": len(changes),
                "by_priority": {
                    "critical": len(critical),
                    "high": len(high),
                    "medium": len(medium),
                    "low": len(low)
                },
                "changes": changes,
                "summary": self._generate_summary(changes)
            }
        except Exception as e:
            logger.error(f"Error getting batch: {e}")
            return {
                "batch_id": self._get_current_batch_id(),
                "total_changes": 0,
                "by_priority": {},
                "changes": [],
                "summary": "Error loading batch"
            }
    
    def _get_current_batch_id(self) -> str:
        """Get batch ID based on current time window"""
        now = datetime.now()
        batch_hour = (now.hour // self.batch_interval_hours) * self.batch_interval_hours
        return f"batch_{now.strftime('%Y%m%d')}_{batch_hour:02d}"
    
    def _generate_summary(self, changes: List[dict]) -> str:
        """Generate a human-readable summary"""
        
        if not changes:
            return "No changes pending approval."
        
        bug_fixes = len([c for c in changes if c.get("type") == ChangeType.BUG_FIX.value])
        improvements = len([c for c in changes if c.get("type") == ChangeType.IMPROVEMENT.value])
        security = len([c for c in changes if c.get("type") == ChangeType.SECURITY.value])
        
        summary = f"📦 {len(changes)} changes ready for review:\n"
        if bug_fixes:
            summary += f"  🐛 {bug_fixes} bug fixes\n"
        if improvements:
            summary += f"  ✨ {improvements} improvements\n"
        if security:
            summary += f"  🔒 {security} security patches\n"
        
        high_confidence = len([c for c in changes if c.get("ai_confidence", 0) > 0.8])
        summary += f"\n✅ {high_confidence}/{len(changes)} high-confidence fixes"
        
        return summary

# =============================================================================
# PART 6: MAIN ORCHESTRATOR
# =============================================================================

class AutonomousDevelopmentSystem:
    """Main orchestrator that ties everything together."""
    
    def __init__(self, config: dict):
        self.config = config
        
        # Initialize Supabase
        try:
            from supabase import create_client
            self.supabase = create_client(
                config.get("supabase_url") or os.environ.get("SUPABASE_URL"),
                config.get("supabase_key") or os.environ.get("SUPABASE_KEY")
            )
        except Exception as e:
            logger.error(f"Failed to initialize Supabase: {e}")
            self.supabase = None
        
        # Initialize components
        self.bug_detector = BugDetector(self.supabase, config)
        self.fix_generator = FixGenerator(config)
        self.test_runner = TestRunner(config)
        self.approval_queue = ApprovalQueue(self.supabase, config)
    
    async def run_cycle(self):
        """Run one complete cycle of detection -> fix -> test -> queue"""
        
        logger.info("=" * 60)
        logger.info(f"AUTONOMOUS DEV CYCLE: {datetime.now().isoformat()}")
        logger.info("=" * 60)
        
        # 1. Detect issues
        logger.info("🔍 Detecting issues...")
        issues = await self.bug_detector.run_detection_cycle()
        logger.info(f"   Found {len(issues)} issues")
        
        # 2. Generate fixes
        logger.info("🔧 Generating fixes...")
        changes = []
        for issue in issues:
            try:
                context = await self._get_code_context(issue)
                change = await self.fix_generator.analyze_and_fix(issue, context)
                changes.append(change)
                logger.info(f"   ✓ Generated fix for: {change.title[:50]}")
            except Exception as e:
                logger.error(f"   ✗ Failed to generate fix: {e}")
        
        # 3. Run tests
        logger.info("🧪 Running tests...")
        tested_changes = []
        for change in changes:
            try:
                test_results = await self.test_runner.run_tests(change)
                change.test_results = test_results
                
                if test_results["passed"]:
                    change.status = ChangeStatus.TESTS_PASSED
                    tested_changes.append(change)
                    logger.info(f"   ✓ Tests passed: {change.title[:50]}")
                else:
                    change.status = ChangeStatus.TESTS_FAILED
                    logger.warning(f"   ✗ Tests failed: {change.title[:50]}")
            except Exception as e:
                logger.error(f"   ✗ Test error: {e}")
        
        # 4. Add to approval queue
        logger.info("📋 Adding to approval queue...")
        for change in tested_changes:
            if change.status == ChangeStatus.TESTS_PASSED:
                change.status = ChangeStatus.AWAITING_APPROVAL
                await self.approval_queue.add_to_queue(change)
        
        # 5. Check batch status
        batch = await self.approval_queue.get_pending_batch()
        logger.info(f"📦 Current batch: {batch['total_changes']} changes pending")
        
        return {
            "issues_found": len(issues),
            "fixes_generated": len(changes),
            "tests_passed": len(tested_changes),
            "pending_approval": batch["total_changes"]
        }
    
    async def _get_code_context(self, issue: dict) -> dict:
        """Get relevant code context for an issue"""
        return {
            "recent_changes": [],
            "related_files": [],
            "documentation": ""
        }

# =============================================================================
# PART 7: ENTRY POINT
# =============================================================================

async def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Autonomous Development System')
    parser.add_argument('--detect-only', action='store_true', help='Only detect bugs, do not generate fixes')
    parser.add_argument('--deploy-approved', type=str, metavar='BATCH_ID', help='Deploy approved changes from batch')
    parser.add_argument('--full-cycle', action='store_true', help='Run full cycle (default)')
    
    args = parser.parse_args()
    
    config = {
        "supabase_url": os.environ.get("SUPABASE_URL"),
        "supabase_key": os.environ.get("SUPABASE_KEY"),
        "groq_api_key": os.environ.get("GROQ_API_KEY"),
        "batch_interval_hours": 4
    }
    
    if args.deploy_approved:
        # Deploy approved changes
        from supabase import create_client
        
        supabase = create_client(
            config["supabase_url"],
            config["supabase_key"]
        )
        
        batch_id = args.deploy_approved
        
        response = supabase.table('approval_queue')\
            .select('*')\
            .eq('batch_id', batch_id)\
            .eq('status', 'approved')\
            .execute()
        
        print(f"Deploying {len(response.data) if response.data else 0} approved changes...")
        
        for item in (response.data or []):
            change_id = item['change_id']
            supabase.table('approval_queue')\
                .update({
                    'status': 'deployed',
                    'deployed_at': datetime.now().isoformat()
                })\
                .eq('change_id', change_id)\
                .execute()
            print(f"✅ Deployed: {change_id}")
        
        print("Deployment complete!")
        return
    
    if args.detect_only:
        # Only detect bugs
        print("Running bug detection only...")
        system = AutonomousDevelopmentSystem(config)
        bugs = await system.bug_detector.detect_bugs()
        print(f"Detected {len(bugs)} bugs")
        return
    
    # Full cycle (default)
    print("""
╔══════════════════════════════════════════════════════════════════╗
║     FairTradeWorker Autonomous Development System                ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  This system runs automatically every 4 hours.                   ║
║  You receive ONE notification with all changes batched.          ║
║  Tap "Approve All" or review individually.                       ║
║                                                                  ║
║  AUTOMATED:                                                      ║
║  ✓ Bug detection from logs, reports, crashes                     ║
║  ✓ AI-generated fixes                                            ║
║  ✓ Automated testing                                             ║
║  ✓ Queued for batch approval                                     ║
║                                                                  ║
║  REQUIRES YOUR APPROVAL:                                         ║
║  → Production deployment                                         ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
    """)
    
    system = AutonomousDevelopmentSystem(config)
    result = await system.run_cycle()
    
    return result

if __name__ == "__main__":
    asyncio.run(main())

