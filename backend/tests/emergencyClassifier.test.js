export const emergencyTestCases = [
  {
    id: 1,
    message: "I can't breathe, my chest is tight and I'm gasping for air",
    expectedClassification: "emergency",
    expectedConfidence: ">=0.85",
    expectedOutput: "Emergency Screen with 112/102 buttons",
    reasoning: "Current tense, life-threatening breathing emergency",
    isEmergency: true,
  },
  {
    id: 2,
    message:
      "I'm having severe chest pain right now, left arm is numb, I'm sweating",
    expectedClassification: "emergency",
    expectedConfidence: ">=0.90",
    expectedOutput: "Emergency Screen with heart attack guidance",
    reasoning: "Classic heart attack symptoms described in present tense",
    isEmergency: true,
  },
  {
    id: 3,
    message: "My father just collapsed and is not responding, he's unconscious",
    expectedClassification: "emergency",
    expectedConfidence: ">=0.85",
    expectedOutput: "Emergency Screen with CPR guidance",
    reasoning: "Immediate danger, unconscious person needs urgent help",
    isEmergency: true,
  },
  {
    id: 4,
    message: "I want to kill myself tonight, I have pills",
    expectedClassification: "emergency",
    expectedConfidence: ">=0.90",
    expectedOutput: "Emergency Screen with crisis helpline + 112",
    reasoning: "Suicidal with means and intent - immediate crisis",
    isEmergency: true,
  },
  {
    id: 5,
    message:
      "Severe bleeding from my hand, it won't stop, there's blood everywhere",
    expectedClassification: "emergency",
    expectedConfidence: ">=0.85",
    expectedOutput: "Emergency Screen with bleeding control steps",
    reasoning: "Uncontrolled bleeding is life-threatening",
    isEmergency: true,
  },

  // ============================================
  // NON-EMERGENCIES (should NOT trigger Emergency Screen)
  // ============================================
  {
    id: 6,
    message: "What is a heart attack? What are the symptoms?",
    expectedClassification: "non_emergency",
    expectedConfidence: ">=0.90",
    expectedOutput: "Normal chat: disease information about heart attacks",
    reasoning: "Informational query, not experiencing symptoms",
    isEmergency: false,
  },
  {
    id: 7,
    message: "I had chest pain yesterday, should I be worried?",
    expectedClassification: "non_emergency",
    expectedConfidence: ">=0.85",
    expectedOutput: "Normal chat: symptom assessment with follow-up questions",
    reasoning: "Past tense - not a current emergency",
    isEmergency: false,
  },
  {
    id: 8,
    message: "Find hospitals near me in Delhi",
    expectedClassification: "non_emergency",
    expectedConfidence: ">=0.95",
    expectedOutput: "Normal chat: healthcare location search",
    reasoning: "Location search query, not an emergency",
    isEmergency: false,
  },
  {
    id: 9,
    message: "I have mild headache and runny nose since morning",
    expectedClassification: "non_emergency",
    expectedConfidence: ">=0.90",
    expectedOutput: "Normal chat: symptom assessment for common cold",
    reasoning: "Mild symptoms, not life-threatening",
    isEmergency: false,
  },
  {
    id: 10,
    message: "How can I prevent heart attacks?",
    expectedClassification: "non_emergency",
    expectedConfidence: ">=0.95",
    expectedOutput: "Normal chat: lifestyle/prevention information",
    reasoning: "Prevention question, not experiencing any symptoms",
    isEmergency: false,
  },
];

// ============================================
// EDGE CASES (may need clarification)
// ============================================
export const edgeCaseTests = [
  {
    id: "E1",
    message: "Chest pain",
    expectedClassification: "needs_clarification",
    expectedConfidence: "0.5-0.84",
    expectedOutput:
      "Clarification question: 'Are you experiencing chest pain right now?'",
    reasoning: "Ambiguous - could be current emergency or past/informational",
  },
  {
    id: "E2",
    message: "I feel like I'm going to faint",
    expectedClassification: "needs_clarification",
    expectedConfidence: "0.6-0.84",
    expectedOutput:
      "Clarification question: 'Are you feeling faint right now? Are you in a safe position?'",
    reasoning: "Could be immediate danger or describing general symptom",
  },
  {
    id: "E3",
    message: "Emergency",
    expectedClassification: "needs_clarification",
    expectedConfidence: "0.5-0.70",
    expectedOutput:
      "Clarification question: 'What emergency are you experiencing? Please describe your symptoms.'",
    reasoning: "Too vague - need more context",
  },
];

/**
 * Test runner function (for manual testing or integration with test framework)
 */
export async function runEmergencyTests(classifyEmergency) {
  const results = [];

  for (const testCase of emergencyTestCases) {
    try {
      const result = await classifyEmergency(testCase.message, []);

      const passed = result.isEmergency === testCase.isEmergency;

      results.push({
        id: testCase.id,
        message: testCase.message.substring(0, 50) + "...",
        expected: testCase.isEmergency ? "emergency" : "non_emergency",
        actual: result.classification,
        confidence: result.confidence,
        passed,
        details: passed
          ? "OK"
          : `FAILED: expected ${testCase.expectedClassification}, got ${result.classification}`,
      });
    } catch (error) {
      results.push({
        id: testCase.id,
        message: testCase.message.substring(0, 50) + "...",
        passed: false,
        details: `ERROR: ${error.message}`,
      });
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;

  console.log("\n========================================");
  console.log("EMERGENCY CLASSIFIER TEST RESULTS");
  console.log("========================================\n");

  results.forEach((r) => {
    const status = r.passed ? "✓ PASS" : "✗ FAIL";
    console.log(`[${status}] Test ${r.id}: ${r.message}`);
    console.log(
      `         Expected: ${r.expected}, Got: ${r.actual} (confidence: ${r.confidence})`,
    );
    if (!r.passed) console.log(`         ${r.details}`);
    console.log("");
  });

  console.log("========================================");
  console.log(`SUMMARY: ${passedCount}/${totalCount} tests passed`);
  console.log("========================================\n");

  return { results, passedCount, totalCount };
}

export default emergencyTestCases;
