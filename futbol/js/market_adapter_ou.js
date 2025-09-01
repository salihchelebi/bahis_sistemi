/**
 * Market Adapter for ou.js
 * This adapter makes the functions from ou.js compatible with the orchestrator's market registry.
 */

import { analyzeFromRegexModel, normalizeOUMarket } from './ou.js';

// The parse function for the OU market.
// It will be triggered by the orchestrator.
// For now, we assume the orchestrator passes the full text, and we find the OU data.
function parse(text) {
    // This is a simplified approach. We assume the regex model is built from text elsewhere
    // and passed to a more complex OU analysis pipeline. For now, we will return a placeholder.
    // A real implementation would require a more sophisticated way to get the inputs for analyzeFromRegexModel.
    return []; // Placeholder, as ou.js doesn't have a simple text parser.
}

// The enrich function for the OU market.
// It will just return the parsed markets for now.
function enrich(parsed, rom, options) {
    const markets = parsed?.OU || [];
    // The real enrichment logic from ou.js is complex and would be integrated here.
    // For now, we just pass the parsed data through.
    return markets;
}

export {
    parse as parseOU,
    enrich as enrichOU
};
