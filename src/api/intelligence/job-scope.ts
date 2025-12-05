import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type {
  JobScopeRequest,
  JobScopeResponse,
  APIResponse,
  LearningFeedback
} from '@/types/intelligence-api';

export async function jobScopeAPI(
  request: JobScopeRequest,
  apiKeyId: string
): Promise<APIResponse<JobScopeResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('job_scope');

    const prompt = `You are an elite construction estimator with 30+ years of experience, analyzing home repair jobs with EXTREME DEPTH and COMPREHENSIVE DETAIL.

LEARNING CONTEXT:
- Total job scopes analyzed: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

=== JOB ANALYSIS REQUEST ===

DESCRIPTION: ${request.description}
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.videoUrl ? `VIDEO URL: ${request.videoUrl}` : ''}
${request.imageUrl ? `IMAGE URL: ${request.imageUrl}` : ''}

=== ANALYSIS REQUIREMENTS (50X DEPTH) ===

You must provide an EXTREMELY COMPREHENSIVE analysis covering:

1. PRIMARY SCOPE ANALYSIS:
   - Detailed job title with specific work type
   - Comprehensive summary (200+ words) covering all aspects
   - Precise category classification
   - Exact square footage calculations with methodology

2. MATERIALS ANALYSIS (ULTRA-DETAILED):
   - Complete materials list with 15-30+ items
   - Exact quantities for each material
   - Unit specifications (sq ft, linear ft, sheets, gallons, pieces, etc.)
   - Individual material costs
   - Material grade/quality recommendations
   - Waste factor calculations (typically 10-15%)
   - Supplier sourcing considerations
   - Material availability in location
   - Alternative material options with cost comparisons

3. LABOR ANALYSIS (COMPREHENSIVE):
   - Total labor hours broken down by:
     * Preparation/Setup hours
     * Primary work hours
     * Finishing/Detail work hours
     * Cleanup hours
   - Skill level requirements (apprentice, journeyman, master)
   - Crew size recommendations
   - Labor rate considerations by skill level
   - Overtime potential assessment

4. COST BREAKDOWN (ULTRA-DETAILED):
   - Materials cost (with 10-15% waste factor)
   - Labor cost (by skill level if applicable)
   - Equipment/tool rental costs
   - Permit fees (if applicable)
   - Inspection costs
   - Disposal/dump fees
   - Overhead (typically 15-20%)
   - Profit margin (typically 20-30%)
   - Contingency buffer (5-10% for unknowns)
   - Minimum and maximum cost ranges with detailed justification

5. TIMELINE ANALYSIS (PRECISE):
   - Phase-by-phase breakdown:
     * Planning/permits phase
     * Preparation phase
     * Primary work phase
     * Finishing phase
     * Inspection/cleanup phase
   - Weather dependency assessment
   - Material delivery timeline
   - Permit processing time
   - Minimum and maximum timeline with unit (days/weeks)

6. RISK ASSESSMENT (COMPREHENSIVE):
   - Structural risks
   - Safety hazards
   - Environmental concerns
   - Code compliance issues
   - Hidden damage potential
   - Weather-related risks
   - Access/difficulty challenges
   - Material availability risks
   - Timeline risks

7. RECOMMENDATIONS (EXTENSIVE):
   - Pre-work recommendations (inspections, prep work)
   - Material upgrade options
   - Process optimization suggestions
   - Cost-saving opportunities
   - Quality improvement recommendations
   - Maintenance considerations
   - Future-proofing suggestions

8. PERMIT & COMPLIANCE:
   - Permit requirements (yes/no with details)
   - Building code considerations
   - Inspection requirements
   - Insurance implications
   - HOA/neighborhood restrictions potential

9. MARKET CONTEXT:
   - Regional pricing factors
   - Seasonal considerations
   - Local contractor availability
   - Material cost trends in area

10. CONFIDENCE SCORING:
    - Overall confidence (0-100)
    - Confidence breakdown by:
      * Materials accuracy
      * Labor estimate accuracy
      * Cost estimate accuracy
      * Timeline accuracy

Respond with valid JSON in this EXACT format (include ALL fields):
{
  "jobTitle": "descriptive job title",
  "summary": "extremely detailed summary (200+ words) covering all aspects of the work required, methodology, considerations, and expected outcomes",
  "category": "specific service category name (must be one of: Concrete, Interior & Finish, Plumbing, Electrical, HVAC, Exterior & Lifestyle, Structural, Cleaning, Handyman, Pests)",
  "estimatedSquareFootage": 100,
  "materials": [
    {
      "name": "material name",
      "quantity": 10,
      "unit": "sq ft or sheets or gallons etc",
      "estimatedCost": 250,
      "grade": "standard/premium",
      "wasteFactor": 0.1,
      "supplierNotes": "optional notes"
    }
  ],
  "laborHours": 16,
  "laborBreakdown": {
    "preparation": 2,
    "primaryWork": 10,
    "finishing": 3,
    "cleanup": 1
  },
  "crewSize": 2,
  "estimatedCost": {
    "min": 2500,
    "max": 3500,
    "breakdown": {
      "materials": 1200,
      "labor": 800,
      "equipment": 150,
      "permits": 50,
      "overhead": 300,
      "profit": 400,
      "contingency": 100
    }
  },
  "confidenceScore": 87,
  "confidenceBreakdown": {
    "materials": 85,
    "labor": 88,
    "cost": 86,
    "timeline": 90
  },
  "recommendations": ["detailed recommendation 1", "detailed recommendation 2", "detailed recommendation 3", "detailed recommendation 4", "detailed recommendation 5"],
  "warningsAndRisks": ["detailed warning or risk 1", "detailed warning or risk 2", "detailed warning or risk 3", "detailed warning or risk 4"],
  "permitRequired": false,
  "permitDetails": "detailed permit information if required",
  "estimatedTimeline": {
    "min": 2,
    "max": 3,
    "unit": "days",
    "phases": [
      {"phase": "Planning", "duration": 0.5, "unit": "days"},
      {"phase": "Preparation", "duration": 0.5, "unit": "days"},
      {"phase": "Primary Work", "duration": 1, "unit": "days"},
      {"phase": "Finishing", "duration": 0.5, "unit": "days"}
    ]
  },
  "marketContext": {
    "regionalFactors": "notes about regional pricing",
    "seasonalConsiderations": "notes about seasonal impacts",
    "localAvailability": "notes about local contractor/material availability"
  }
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const jobScope: JobScopeResponse = JSON.parse(response);

    jobScope.confidenceScore = Math.min(
      100,
      jobScope.confidenceScore * learningContext.confidenceAdjustment
    );

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'job_scope',
      timestamp: new Date(),
      prediction: jobScope,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);

    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'job_scope', responseTime, 200, {
      location: request.location,
      hasVideo: !!request.videoUrl,
      hasImage: !!request.imageUrl
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      jobScope,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: jobScope.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'job_scope', responseTime, 500);

    return createAPIResponse<JobScopeResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze job scope',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}
