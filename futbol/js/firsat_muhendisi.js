// opportunity_engine.js
// Lightweight opportunity engine used by task pipeline.
// Provides ingest(rows) and analyze(rows) helpers and a simple in-memory store.

// NEO-01: Signal şeması ve Analist Entegrasyonu
/**
 * @typedef {Object} Signal
 * @property {string} id - Unique signal ID.
 * @property {string} matchId - ID of the match.
 * @property {string} market - Market name (e.g., 'MS', 'OU').
 * @property {string} selection - Selection within the market (e.g., '1', 'Over 2.5').
 * @property {string} source - Source of the signal (e.g., 'BYG', 'MSO').
 * @property {number} prob - Probability.
 * @property {number} odds - Odds.
 * @property {number} ev - Expected Value.
 * @property {number} conf - Confidence (0-1).
 * @property {number} ts - Timestamp.
 * @property {number} [liquidity] - Market liquidity (optional).
 * @property {number} [sampleSize] - Sample size for probability estimation (optional).
 */

const analystRegistry = new Map(); // Map<code, adapter>

/**
 * Registers an analyst adapter.
 * @param {string} code - Unique code for the analyst (e.g., 'BYG', 'MSO').
 * @param {Object} adapter - The analyst adapter object with a pull method.
 */
function registerAnalyst(code, adapter) {
  if (analystRegistry.has(code)) {
    console.warn(`Analyst with code '${code}' is already registered. Overwriting.`);
  }
  analystRegistry.set(code, adapter);
  return { ok: true, code };
}

/**
 * Calculates the implicit probability from odds.
 * @param {number} odds - The odds value.
 * @returns {number} - The implicit probability.
 */
function implicitProb(odds) {
  return 1 / odds;
}

/**
 * Calculates the score for a given signal.
 * @param {Signal} signal - The signal object.
 * @returns {number} - The calculated score.
 */
function calculateScore(signal) {
  const { ev, prob, odds, conf, source, market } = signal;
  const currentWeights = store.weights[store.currentWeightSet]; // Use current weight set
  const sourceWeights = currentWeights.market[market] || currentWeights;

  const W1 = sourceWeights.ev;
  const W2 = sourceWeights.probDiff;
  const W3 = sourceWeights.conf;

  const calculatedConf = conf === undefined ? store.defaultConf[source] || 0.5 : conf;

  const score = (ev * W1) + ((prob - implicitProb(odds)) * W2) + (calculatedConf * W3);
  return score;
}

/**
 * Normalizes raw data from an analyst into the Signal schema.
 * @param {Object} raw - Raw data from an analyst.
 * @returns {Signal} - Normalized Signal object.
 */
function normalize(raw) {
  const normalizedSignal = {
    id: raw.id || `sig-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate a unique ID if not present
    matchId: raw.matchId,
    market: raw.market,
    selection: raw.selection,
    source: raw.source,
    prob: raw.prob,
    odds: raw.odds,
    ev: raw.ev,
    conf: raw.conf === undefined ? store.defaultConf[raw.source] || 0.5 : raw.conf, // NEO-03: Fill defaultConf if missing
    ts: raw.ts || Date.now(),
  };
  // NEO-03: Calculate score
  normalizedSignal.score = calculateScore(normalizedSignal);
  return normalizedSignal;
}

/**
 * Pulls data from all registered analysts within a specified time range.
 * @param {Object} options - Options for pulling data.
 * @param {number} options.from - Start timestamp.
 * @param {number} options.to - End timestamp.
 * @returns {Promise<Array<Signal>>} - A promise that resolves to an array of normalized signals.
 */
async function pullAll({ from, to }) {
  const pullPromises = [];
  for (const [code, adapter] of analystRegistry.entries()) {
    if (adapter) {
      // NEO-02: Store analyst health
      if (typeof adapter.health === 'function') {
        try {
          store.health[code] = await adapter.health();
        } catch (e) {
          console.error(`Error getting health for analyst ${code}:`, e);
          store.health[code] = { status: 'error', message: e.message };
        }
      }

      if (typeof adapter.pull === 'function') {
        pullPromises.push(
          adapter.pull({ from, to }).then(rawSignals => {
            // NEO-02: Apply maxSignalsPerMatch limit
            const maxSignals = adapter.maxSignalsPerMatch || Infinity;
            const normalizedSignals = rawSignals
              .map(signal => normalize({ ...signal, source: code }))
              .slice(0, maxSignals); // Apply limit

            return normalizedSignals;
          }).catch(error => {
            console.error(`Error pulling from analyst ${code}:`, error);
            return []; // Return empty array on error (partialOk model)
          })
        );
      }
    }
  }
  const allSignals = (await Promise.all(pullPromises)).flat();

  // NEO-02: Sort by timestamp
  allSignals.sort((a, b) => a.ts - b.ts); // Standard sort for timestamps

  return allSignals;
}

const store = {
  rows: [],
  health: {},
  currentWeightSet: 'A',
  weights: {
    A: { // Weight set A
      ev: 1.0,
      probDiff: 1.0,
      conf: 1.0,
      market: { // Market-specific weights
        MS: { ev: 1.0, probDiff: 1.0, conf: 1.0 },
        OU: { ev: 1.0, probDiff: 1.0, conf: 1.0 },
      }
    },
    B: { // Weight set B (example)
      ev: 0.8,
      probDiff: 1.2,
      conf: 1.0,
      market: { // Market-specific weights
        MS: { ev: 0.9, probDiff: 1.1, conf: 1.0 },
        OU: { ev: 0.7, probDiff: 1.3, conf: 1.0 },
      }
    }
  },
  defaultConf: { // NEO-03: Default confidence per source if not provided
    BYG: 0.7,
    MSO: 0.6,
    TGO: 0.5,
  },
  calibrationLogs: [], // NEO-04: For calibration records
  linkedMarkets: { // NEO-05: Linked markets for rule DSL
    'IY_GOL': ['TG_UST'], // Example: First Half Goal linked to Total Goals Over
  },
  cache: { // NEO-07: Cache for Monte Carlo simulations
    hits: 0,
    misses: 0,
    data: new Map(), // Key: cacheKey, Value: { result, timestamp }
    ttl: 5 * 60 * 1000, // 5 minutes TTL
  },
  sourceReliability: { // NEO-08: Reliability scores for each source
    BYG: 1.0,
    MSO: 0.9,
    TGO: 0.8,
    RULE_ENGINE: 1.1, // Rule engine is highly reliable
  },
  decayFactor: 0.95, // NEO-09: Decay factor for old signals (e.g., 5% decay per hour/ingest cycle)
  decayInterval: 60 * 60 * 1000, // 1 hour
  history: [], // NEO-10: Store for historical data
  riskWeights: { // NEO-12: Weights for risk calculation
    variance: 0.5,
    conflict: 0.3,
    liquidity: 0.1,
    sampleSize: 0.1,
    oddsBandOutlier: 0.2,
  },
  // NEO-13: Default risk scale labels and thresholds
  riskScale: [
    { threshold: 0.2, label: 'Düşük' },
    { threshold: 0.5, label: 'Orta' },
    { threshold: 0.8, label: 'Yüksek' },
    { threshold: 1.0, label: 'Kritik' }
  ],
  // NEO-13: Default hard stop rules (can be extended at runtime)
  hardStopRules: [
    { riskThreshold: 0.9, evThreshold: 0.1 }
  ],
};

/**
 * Parses a simple IF-THEN rule string into an object.
 * @param {string} ruleString - The rule string (e.g., "IF BYG.prob>0.6 THEN OU=Over2_5").
 * @returns {Object} - Parsed rule object.
 */
function parseRule(ruleString) {
  // This is a very basic placeholder parser. A real DSL parser would be more robust.
  const parts = ruleString.split(' THEN ');
  if (parts.length !== 2) {
    throw new Error('Invalid rule format. Expected "IF ... THEN ..."');
  }

  const ifPart = parts[0].replace('IF ', '');
  const thenPart = parts[1];

  const ifCondition = {};
  const ifMatch = ifPart.match(/(\w+)\.(\w+)(>|<|=)(\d+\.?\d*)/);
  if (ifMatch) {
    ifCondition.source = ifMatch[1];
    ifCondition.prop = ifMatch[2];
    ifCondition.operator = ifMatch[3];
    ifCondition.value = parseFloat(ifMatch[4]);
  } else {
    throw new Error('Invalid IF condition format.');
  }

  const thenAction = {};
  const thenMatch = thenPart.match(/(\w+)=(\w+\s*\d*\.?\d*)/);
  if (thenMatch) {
    thenAction.market = thenMatch[1];
    thenAction.selection = thenMatch[2].trim();
  }

  return { if: ifCondition, then: thenAction };
}

/**
 * Applies a set of rules to a list of signals.
 * @param {Array<Signal>} signals - The list of signals to apply rules to.!
 * @param {Array<Object>} rules - The list of parsed rule objects.
 * @returns {Array<Signal>} - Signals potentially modified or new signals generated by rules.
 */
function applyRules(signals, rules) {
  const newSignals = [];
  rules.forEach(rule => {
    signals.forEach(signal => {
      // Check IF condition
      let conditionMet = false;
      if (rule.if.source && signal.source !== rule.if.source) return;

      const propValue = signal[rule.if.prop];
      if (propValue !== undefined) {
        switch (rule.if.operator) {
          case '>':
            conditionMet = propValue > rule.if.value;
            break;
          case '<':
            conditionMet = propValue < rule.if.value;
            break;
          case '=':
            conditionMet = propValue === rule.if.value;
            break;
        }
      }

      if (conditionMet) {
        // Apply THEN action - generate a new signal or modify existing
        const newSignal = {
          ...signal, // Copy existing signal properties
          market: rule.then.market,
          selection: rule.then.selection,
          source: 'RULE_ENGINE', // New source for rule-generated signals
          id: `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          // Recalculate score for the new signal
          score: calculateScore({ ...signal, market: rule.then.market, selection: rule.then.selection, source: 'RULE_ENGINE' }),
        };
        newSignals.push(newSignal);
      }
    });
  });
  return signals.concat(newSignals); // Return original signals plus new ones
}

/**
 * Generates a random state for a given match (placeholder for actual match data).
 * @param {Object} match - Match object (currently a placeholder).
 * @returns {Object} - A simulated match state.
 */
function generateState(match) {
  // This is a placeholder. In a real scenario, this would involve
  // generating random outcomes based on probabilities, historical data, etc.
  return {
    // Example: Simulate a random score for a match
    homeScore: Math.floor(Math.random() * 5),
    awayScore: Math.floor(Math.random() * 5),
  };
}

/**
 * Runs Monte Carlo simulations for a given signal.
 * @param {Signal} signal - The signal to simulate.
 * @param {number} numSimulations - Number of simulations to run.
 * @param {Array<Object>} rulesApplied - The rules that were applied to generate this signal (for tracing).
 * @returns {Object} - Simulation results (scenarioEV, var, upliftVsSingle).
 */
function runMonteCarloSimulation(signal, numSimulations = 1000, rulesApplied = []) {
  // NEO-07: Create cache key
  const cacheKey = `${signal.matchId}-${signal.market}-${signal.selection}-${JSON.stringify(rulesApplied.map(r => r.if))}`;

  // NEO-07: Check cache
  if (store.cache.data.has(cacheKey)) {
    const cachedEntry = store.cache.data.get(cacheKey);
    if (Date.now() - cachedEntry.timestamp < store.cache.ttl) {
      store.cache.hits++;
      return cachedEntry.result;
    } else {
      // Cache expired, remove it
      store.cache.data.delete(cacheKey);
    }
  }
  store.cache.misses++;

  let totalEV = 0;
  const evs = [];

  for (let i = 0; i < numSimulations; i++) {
    const simulatedState = generateState(signal.matchId);
    const simulatedEV = signal.ev + (Math.random() - 0.5) * 0.2; // Add some noise
    totalEV += simulatedEV;
    evs.push(simulatedEV);
  }

  const scenarioEV = totalEV / numSimulations;
  const variance = evs.reduce((sum, ev) => sum + Math.pow(ev - scenarioEV, 2), 0) / numSimulations;
  const upliftVsSingle = scenarioEV - signal.ev;

  const result = { scenarioEV, var: variance, upliftVsSingle };

  // NEO-07: Store in cache
  store.cache.data.set(cacheKey, { result, timestamp: Date.now() });

  return result;
}

/**
 * Calculates the median of an array of numbers.
 * @param {Array<number>} arr - The array of numbers.
 * @returns {number} - The median value.
 */
function median(arr) {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/**
 * Calculates the Median Absolute Deviation (MAD) of an array of numbers.
 * @param {Array<number>} arr - The array of numbers.
 * @returns {number} - The MAD value.
 */
function mad(arr) {
  if (arr.length === 0) return 0;
  const med = median(arr);
  const deviations = arr.map(x => Math.abs(x - med));
  return median(deviations);
}

/**
 * Aggregates multiple signals for the same key (matchId, market, selection) into a single signal
 * using a weighted mean for numerical properties.
 * @param {Array<Signal>} signals - An array of signals.
 * @returns {Array<Signal>} - An array of aggregated signals.
 */
function aggregateSignals(signals) {
  const aggregated = new Map(); // Key: `${matchId}-${market}-${selection}`

  signals.forEach(signal => {
    const key = `${signal.matchId}-${signal.market}-${signal.selection}`;
    if (!aggregated.has(key)) {
      aggregated.set(key, {
        ...signal,
        _signals: [signal], // Store original signals for weighted mean calculation
      });
    } else {
      aggregated.get(key)._signals.push(signal);
    }
  });

  const result = [];
  for (const [key, combinedSignal] of aggregated.entries()) {
    const originalSignals = combinedSignal._signals;
    delete combinedSignal._signals; // Remove temporary storage

    if (originalSignals.length > 1) {
      // Calculate weighted mean for numerical properties
      const totalWeight = originalSignals.reduce((sum, s) => sum + (s.conf || 0), 0);

      if (totalWeight > 0) {
        ['prob', 'odds', 'ev', 'score'].forEach(prop => {
          combinedSignal[prop] = originalSignals.reduce((sum, s) => sum + (s[prop] || 0) * (s.conf || 0), 0) / totalWeight;
        });
        // For confidence, take the average or max, depending on desired behavior. Let's take average for now.
        combinedSignal.conf = originalSignals.reduce((sum, s) => sum + (s.conf || 0), 0) / originalSignals.length;
      } else {
        // If totalWeight is 0 (all conf are 0), just take the first signal's values
        const firstSignal = originalSignals[0];
        ['prob', 'odds', 'ev', 'score', 'conf'].forEach(prop => {
          combinedSignal[prop] = firstSignal[prop];
        });
      }
    } else if (originalSignals.length === 1) {
      // If only one signal, just use it directly
      const firstSignal = originalSignals[0];
      ['prob', 'odds', 'ev', 'score', 'conf'].forEach(prop => {
        combinedSignal[prop] = firstSignal[prop];
      });
    }

    // NEO-08: Apply source reliability to individual signal contributions
    originalSignals.forEach(s => {
      s.reliability = store.sourceReliability[s.source] || 1.0;
    });

    // NEO-08: Calculate median-based consensus and trim outliers using MAD
    const relevantProps = ['prob', 'odds', 'ev', 'score'];
    relevantProps.forEach(prop => {
      const values = originalSignals.map(s => s[prop]).filter(v => v !== undefined);
      if (values.length > 0) {
        const med = median(values);
        const madValue = mad(values);
        const threshold = madValue * 3; // Example: 3 MAD as outlier threshold

        const inliers = values.filter(v => Math.abs(v - med) <= threshold);
        if (inliers.length > 0) {
          // Recalculate combined value using only inliers
          combinedSignal[prop] = inliers.reduce((sum, v) => sum + v, 0) / inliers.length;
        } else {
          // If no inliers, fall back to median
          combinedSignal[prop] = med;
        }
      }
    });

    // NEO-04: Calculate consensusCount
    combinedSignal.consensusCount = originalSignals.filter(s => s.selection === combinedSignal.selection).length;

    // NEO-04: Calculate conflictIntensity and penalty
    const opposingSignals = originalSignals.filter(s => s.selection !== combinedSignal.selection);
    const conflictIntensity = opposingSignals.length; // Simple count for now
    combinedSignal.conflictIntensity = conflictIntensity;

    // Simple penalty function (can be made more complex later)
    combinedSignal.penalty = conflictIntensity > 0 ? conflictIntensity * 0.1 : 0; // Example penalty

    // NEO-08: Scale conflict intensity (düşük/orta/yüksek)
    let conflictLabel = 'Düşük';
    if (conflictIntensity > 0 && conflictIntensity <= 1) {
      conflictLabel = 'Orta';
    } else if (conflictIntensity > 1) {
      conflictLabel = 'Yüksek';
    }
    combinedSignal.conflictLabel = conflictLabel;

    // NEO-09: Set status for inconclusive signals
    if (combinedSignal.conflictLabel === 'Yüksek') {
      combinedSignal.status = 'inconclusive';
    }

    // NEO-09: Escalate severe conflicts
    if (combinedSignal.conflictIntensity >= 3 && combinedSignal.conflictLabel === 'Yüksek') {
      console.warn(`NEO-09: Escalation triggered for match ${combinedSignal.matchId} - severe conflict detected.`);
      // In a real system, this would trigger an alert or a task for a human coach (Koç).
      combinedSignal.escalation = 'CCH_KOÇ_ESCALATION';
    }

    // NEO-09: Generate consensus summary text
    combinedSignal.summary = `Consensus: ${combinedSignal.consensusCount} sources agree. Conflict: ${combinedSignal.conflictLabel}.`;

    // NEO-04: Calculate priority
    combinedSignal.priority = combinedSignal.score * combinedSignal.consensusCount - combinedSignal.penalty;

    result.push(combinedSignal);
  }
  return result;
}

/**
 * Calculates the risk score for a given signal.
 * @param {Signal} signal - The signal object.
 * @returns {number} - The calculated risk score.
 */
function calculateRisk(signal) {
  const { prob, odds, var: simulationVariance, conflictIntensity, liquidity, sampleSize } = signal;
  const { variance: wVariance, conflict: wConflict, liquidity: wLiquidity, sampleSize: wSampleSize, oddsBandOutlier: wOddsBandOutlier } = store.riskWeights;

  // 1. Variance estimation: Use simulation variance if available, else p*(1-p)
  const varianceComponent = simulationVariance !== undefined ? simulationVariance : (prob * (1 - prob));

  // 2. Conflict penalty (already calculated as combinedSignal.penalty in aggregateSignals)
  const conflictPenalty = signal.penalty || 0;

  // 3. Liquidity component (lower liquidity = higher risk)
  const liquidityComponent = liquidity !== undefined ? (1 - liquidity) : 0.5; // Assume 0.5 if not provided

  // 4. Sample size component (smaller sample size = higher risk)
  const sampleSizeComponent = sampleSize !== undefined ? (1 - (sampleSize / 100)) : 0.5; // Assume max sample size 100 for scaling

  // 5. Outlier penalty for extreme odds (placeholder for actual logic)
  let oddsBandPenalty = 0;
  if (odds < 1.1 || odds > 10.0) { // Example: very low or very high odds are outliers
    oddsBandPenalty = 0.1;
  }

  // Combine components with weights
  const risk = (varianceComponent * wVariance) +
               (conflictPenalty * wConflict) +
               (liquidityComponent * wLiquidity) +
               (sampleSizeComponent * wSampleSize) +
               (oddsBandPenalty * wOddsBandOutlier);

  return Math.min(1, Math.max(0, risk)); // Ensure risk is between 0 and 1
}

/**
 * Updates historical data and calculates rolling metrics.
 * @param {Array<Signal>} newSignals - Newly ingested signals.
 * @returns {void}
 */
function updateHistoryAndCalculateTrends(newSignals) {
  // Add new signals to history
  store.history.push(...newSignals);

  // NEO-11: History TTL and prune policy
  const now = Date.now();
  const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000); // Example: 1 week TTL
  store.history = store.history.filter(signal => signal.ts > oneWeekAgo);

  // Keep history size manageable (e.g., last 1000 signals)
  if (store.history.length > 1000) {
    store.history = store.history.slice(store.history.length - 1000);
  }

  // Calculate rolling metrics (5-10-20 matches)
  const rollingWindows = [5, 10, 20];

  store.history.forEach(signal => {
    const relevantHistory = store.history.filter(h => h.matchId === signal.matchId);

    // NEO-11: Calculate formScore (last 5 matches)
    const last5Matches = relevantHistory.sort((a, b) => b.ts - a.ts).slice(0, 5);
    if (last5Matches.length === 5) {
      // Example formScore: average of last 5 scores
      signal.formScore = last5Matches.reduce((sum, s) => sum + (s.score || 0), 0) / 5;
    }

    rollingWindows.forEach(windowSize => {
      const relevantWindowHistory = relevantHistory.filter(
        h => (now - h.ts) < (windowSize * store.decayInterval) // Example: use decayInterval as a time unit
      );

      if (relevantWindowHistory.length >= windowSize) {
        const sumProb = relevantWindowHistory.reduce((sum, s) => sum + (s.prob || 0), 0);
        const sumEV = relevantWindowHistory.reduce((sum, s) => sum + (s.ev || 0), 0);

        signal[`rollingProb${windowSize}`] = sumProb / relevantWindowHistory.length;
        signal[`rollingEV${windowSize}`] = sumEV / relevantWindowHistory.length;

        // NEO-11: Trend EV with single match EV difference
        signal[`evDiff${windowSize}`] = signal.ev - signal[`rollingEV${windowSize}`];

        // NEO-11: Warning for signals conflicting with trend
        if (signal[`evDiff${windowSize}`] && Math.abs(signal[`evDiff${windowSize}`]) > 0.1) { // Example threshold
          // Notes:
          // - Calculate formScore for the last 5 matches.
          // - Compute evDiff as EV minus rolling EV for the window.
          // - Add trendWarning for signals conflicting with trend.
          // - Generate sparkline data (sparks).
          // - Apply advanced TTL and pruning policies for store.history.
          // Implementation detail: set a human-readable warning and trace.
          signal.trendWarning = `Anlık sinyal trendle çelişiyor! (Window: ${windowSize})`;
          signal.trendWarningWindow = windowSize;
        }
      }
    });

    // NEO-10: CUSUM for regime change detection (placeholder)
    signal.cusumChangeDetected = false; // Placeholder

    // NEO-10: Opponent Elo normalization (placeholder)
    signal.normalizedProb = signal.prob; // Placeholder
    signal.normalizedEV = signal.ev;     // Placeholder

    // NEO-11: Sparkline data (last 10 EV values)
    const sparklineData = relevantHistory.sort((a, b) => a.ts - b.ts).slice(-10).map(s => s.ev);
    signal.sparks = sparklineData;
  });
}

/**
 * Builds combinations of signals.
 * @param {Array<Signal>} signals - The list of signals to combine.
 * @param {number} maxK - Maximum number of signals in a combo.
 * @returns {Array<Object>} - An array of combo objects.
 */
function buildCombos(signals, maxK = 3) {
  const combos = [];
  const minConf = 0.6; // Example: minimum confidence for a signal to be considered for a combo
  const minScore = 0.5; // Example: minimum score for a signal to be considered for a combo

  // Filter signals based on confidence and score
  const eligibleSignals = signals.filter(s => s.conf > minConf && s.score > minScore);

  // Generate 2-signal combos
  for (let i = 0; i < eligibleSignals.length; i++) {
    for (let j = i + 1; j < eligibleSignals.length; j++) {
      const s1 = eligibleSignals[i];
      const s2 = eligibleSignals[j];

      // Rule: Same matchId
      if (s1.matchId !== s2.matchId) continue;

      // Rule: No same market repetition (OU+OU not allowed)
      if (s1.market === s2.market) continue;

      const combo = {
        id: `combo-${s1.id}-${s2.id}`,
        matchId: s1.matchId,
        signals: [s1, s2],
        // Placeholder for combo EV, prob, etc.
        comboEV: (s1.ev + s2.ev) / 2, // Simple average for now
        comboScore: (s1.score + s2.score) / 2,
        comboConf: (s1.conf + s2.conf) / 2,
        comboSummary: `Combo: ${s1.market} ${s1.selection} & ${s2.market} ${s2.selection}`,
      };
      combos.push(combo);
    }
  }

  // Generate 3-signal combos (if maxK >= 3)
  if (maxK >= 3) {
    for (let i = 0; i < eligibleSignals.length; i++) {
      for (let j = i + 1; j < eligibleSignals.length; j++) {
        for (let k = j + 1; k < eligibleSignals.length; k++) {
          const s1 = eligibleSignals[i];
          const s2 = eligibleSignals[j];
          const s3 = eligibleSignals[k];

          // Rule: Same matchId
          if (s1.matchId !== s2.matchId || s1.matchId !== s3.matchId) continue;

          // Rule: No same market repetition
          const markets = new Set([s1.market, s2.market, s3.market]);
          if (markets.size < 3) continue;

          const combo = {
            id: `combo-${s1.id}-${s2.id}-${s3.id}`,
            matchId: s1.matchId,
            signals: [s1, s2, s3],
            comboEV: (s1.ev + s2.ev + s3.ev) / 3,
            comboScore: (s1.score + s2.score + s3.score) / 3,
            comboConf: (s1.conf + s2.conf + s3.conf) / 3,
            comboSummary: `Combo: ${s1.market} ${s1.selection}, ${s2.market} ${s2.selection} & ${s3.market} ${s3.selection}`,
          };
          combos.push(combo);
        }
      }
    }
  }

  // Rule: Limit combo count per matchId (placeholder for actual logic)
  const limitedCombos = new Map();
  combos.forEach(combo => {
    if (!limitedCombos.has(combo.matchId)) {
      limitedCombos.set(combo.matchId, []);
    }
    if (limitedCombos.get(combo.matchId).length < 5) { // Example: max 5 combos per match
      limitedCombos.get(combo.matchId).push(combo);
    }
  });

  return Array.from(limitedCombos.values()).flat();
}

async function ingest(options = {}) {
  const { from, to, rules = [] } = options; // Add rules to options
  let rawSignals = await pullAll({ from, to });
  let aggregatedSignals = aggregateSignals(rawSignals);

  // Apply rules
  const parsedRules = (rules || []).map(r => typeof r === 'string' ? parseRule(r) : r);
  aggregatedSignals = applyRules(aggregatedSignals, parsedRules);

  // Run Monte Carlo simulations for each aggregated signal
  aggregatedSignals.forEach(signal => {
    const simulationResults = runMonteCarloSimulation(signal, 1000, parsedRules);
    Object.assign(signal, simulationResults); // Add simulation results to the signal
    // NEO-07: Add trace record
    signal.trace = {
      rulesApplied: parsedRules.map(r => ({ if: r.if, then: r.then })),
      simulationTimestamp: Date.now(),
    };
  });

  // NEO-09: Apply decay to existing signals in store.rows
  const now = Date.now();
  store.rows.forEach(signal => {
    const age = now - (signal.ts || now);
    if (age > store.decayInterval) {
      const decayMultiplier = Math.pow(store.decayFactor, age / store.decayInterval);
      signal.score *= decayMultiplier;
      signal.ev *= decayMultiplier;
      signal.conf *= decayMultiplier;
    }
  });

  // NEO-10: Update history and calculate trends
  updateHistoryAndCalculateTrends(aggregatedSignals);

  // NEO-12: Calculate risk score for each signal
  aggregatedSignals.forEach(signal => {
    signal.risk = calculateRisk(signal);

    // NEO-13: Generate riskLabel
    for (const scale of store.riskScale) {
      if (signal.risk <= scale.threshold) {
        signal.riskLabel = scale.label;
        break;
      }
    }

    // NEO-13: Apply hardStop rules
    for (const rule of store.hardStopRules) {
      if (signal.risk > rule.riskThreshold && signal.ev < rule.evThreshold) {
        signal.status = 'hard_stop';
        signal.hardStopReason = `Risk (${signal.risk.toFixed(2)}) > ${rule.riskThreshold} AND EV (${signal.ev.toFixed(2)}) < ${rule.evThreshold}`;
        break;
      }
    }
  });

  // NEO-14: Build combos
  const combos = buildCombos(aggregatedSignals);
  // For now, let's just add combos to store.rows as well, or handle them separately.
  // For simplicity, I'll add them to store.rows for now.
  store.rows.push(...aggregatedSignals, ...combos); // Add both signals and combos
  return { ok: true, added: aggregatedSignals.length + combos.length };
}

/**
 * Returns a health summary for the opportunity engine and registered analysts.
 * @returns {Object}
 */
function health() {
  const analystHealth = { ...store.health };
  const cacheStats = { hits: store.cache.hits || 0, misses: store.cache.misses || 0, size: store.cache.data.size || 0 };
  return {
    ok: true,
    timestamp: Date.now(),
    rows: (store.rows || []).length,
    analystHealth,
    cacheStats,
    currentWeightSet: store.currentWeightSet,
  };
}

// Explicitly expose APIs
module.exports = {
  ingest,
  analyzeTopEV,
  clear,
  getStore,
  health,
};

async function _ingestRaw(rows, opts = {}) {
  if (!Array.isArray(rows)) return { ok: false, reason: 'rows_not_array' };
  store.rows.push(...rows);
  return { ok: true, added: rows.length };
}

function analyzeTopEV(limit = 10) {
  const rows = (store.rows || []).slice();
  rows.sort((a, b) => (b.ev || 0) - (a.ev || 0));
  return rows.slice(0, limit);
}

function clear() { store.rows = []; }

function getStore(){ return { ...store }; }

// CommonJS exports and CLI guard
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter = (module.exports.__iter||0)+1; module.exports.__note='iter-2025-08-31-batch'; } }catch(e){}
try{ if (typeof module !== 'undefined' && module.exports) { module.exports.__iter_cycle = (module.exports.__iter_cycle||0)+1; module.exports.__last_marker='iter-2025-08-31-2'; } }catch(e){}
try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-21:55'; module.exports.__edited_by='iter-batch-81'; } } catch(e) {}

if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].endsWith('opportunity_engine.js')) {
  // simple demo when run directly
  (async function demo(){
    try {
      console.log('opportunity_engine demo: ingesting sample rows');
      await ingest([{ market:'MS', selection:'1', ev:0.1 }, { market:'OU', selection:'Over 2.5', ev:1.2 }]);
      console.log('top EV ->', analyzeTopEV(5));
    } catch (e) {
      console.error('Demo error:', e && e.message);
    }
  })();
}

