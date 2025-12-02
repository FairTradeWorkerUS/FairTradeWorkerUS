# County Territory System Documentation

## System Overview

The FairTradeWorker county territory system enables contractors to claim exclusive service territories at the county level across all 3,144 U.S. counties (including continental states, Puerto Rico, and territories). The system uses a first-come, first-served model with the first 300 claims being completely free forever, after which pricing is automatically calculated based on county population and rurality classification.

### How It Works

**Territory Selection & Filtering**: Users can browse available counties through an interactive map or list view. The system provides powerful filtering options including state selection, rurality classification (rural, small, medium, metro), population ranges, and search by county name or FIPS code. When a state filter is applied, the map automatically zooms to that state's boundaries for better visibility. Each county is color-coded on the map: green indicates available territories, red shows claimed territories, and blue highlights counties owned by the current user.

**Real-time Updates**: The system uses Supabase Realtime subscriptions to provide instant updates when territories are claimed or released. As users browse the map, they see live changes without needing to refresh the page. This ensures accurate availability information and prevents double-claiming conflicts.

**Pricing Logic**: Pricing is automatically calculated from county data using the NCHS Urban-Rural Classification Scheme 2023. Counties are classified into four tiers: Rural (under 50,000 population) at $2,500 one-time plus $99/month, Small (50,000-150,000) at $5,000 plus $199/month, Medium (150,000-500,000) at $10,000 plus $399/month, and Metro (over 500,000) at $25,000 plus $799/month. The projected job output is calculated as population multiplied by 500, representing average yearly services spending per capita.

**First 300 Free System**: The first 300 county claims are completely free forever, tracked by timestamp to ensure fairness. Once a user or entity (Individual, LLC, or Corporation) claims their first free territory, they cannot claim another free one—the system enforces one free claim per entity using hash-based validation. After 300 free claims are exhausted, all subsequent claims require payment based on the county's tier.

**Claiming Process**: When a user clicks on an available county, a modal displays detailed information including county name, state, population, rurality classification, projected job output, and calculated pricing. Users must provide entity information (type, email, optional tax ID for businesses) to proceed. The system validates the claim, checks First 300 availability, calculates pricing, and either processes the free claim immediately or initiates Stripe checkout for paid claims.

**Integration with Profiles**: Territory claims are linked to user profiles and entity identifiers. Users can view all their claimed territories in their dashboard, manage subscriptions, and see real-time status updates. The system tracks subscription status, payment history, and territory performance metrics.

**Database Structure**: The territories table stores FIPS codes (unique county identifiers), county names, states, population data, rurality classifications, and generated fields for projected job output. All territory status changes are tracked with timestamps, and Row Level Security ensures users can only view their own claims while allowing public viewing of territory availability.

