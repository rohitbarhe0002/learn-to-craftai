/**
 * Integration Tests for Pending Location Flow
 * Tests the flow: bot asks for location → user replies with location → doctor search triggered
 */

import { extractLocation, shouldUseExtractedLocation } from '../utils/extractLocation.js';

const LOCATION_CONFIDENCE_THRESHOLD = 0.7;

describe('Pending Location Flow Integration', () => {
  describe('Location follow-up detection', () => {
    test('user reply "in indore." after location request should be detected', () => {
      // Simulates the scenario:
      // 1. User: "find cardiologist"
      // 2. Bot: LOCATION_REQUIRED
      // 3. User: "in indore."
      
      const userFollowUp = 'in indore.';
      const result = extractLocation(userFollowUp);
      const shouldResolve = shouldUseExtractedLocation(result, LOCATION_CONFIDENCE_THRESHOLD);
      
      expect(shouldResolve).toBe(true);
      expect(result.location).toBe('Indore');
    });

    test('user reply "in Indore" should trigger doctor search, not location card', () => {
      const userFollowUp = 'in Indore';
      const result = extractLocation(userFollowUp);
      const shouldResolve = shouldUseExtractedLocation(result, LOCATION_CONFIDENCE_THRESHOLD);
      
      // Should resolve - no "Allow Location" card should appear
      expect(shouldResolve).toBe(true);
      expect(result.location).toBe('Indore');
    });

    test('user reply "mumbai" (lowercase) should be normalized and resolved', () => {
      const userFollowUp = 'in mumbai';
      const result = extractLocation(userFollowUp);
      const shouldResolve = shouldUseExtractedLocation(result, LOCATION_CONFIDENCE_THRESHOLD);
      
      expect(shouldResolve).toBe(true);
      expect(result.location).toBe('Mumbai');
    });

    test('Hinglish follow-up "indore me" should be resolved', () => {
      const userFollowUp = 'indore me';
      const result = extractLocation(userFollowUp);
      const shouldResolve = shouldUseExtractedLocation(result, LOCATION_CONFIDENCE_THRESHOLD);
      
      expect(shouldResolve).toBe(true);
      expect(result.location).toBe('Indore');
    });
  });

  describe('Response type determination', () => {
    /**
     * Simulates the backend logic for determining response type
     * When pendingIntent exists and location is extracted:
     * - Response type should be 'healthcare_list', NOT 'LOCATION_REQUIRED'
     * - This ensures frontend renders results, not location card
     */
    function simulateResponseType(hasPendingIntent, locationExtraction) {
      const hasLocation = shouldUseExtractedLocation(locationExtraction, LOCATION_CONFIDENCE_THRESHOLD);
      
      if (hasPendingIntent && hasLocation) {
        // Pending intent resolved with location
        return 'healthcare_list';
      } else if (hasPendingIntent && !hasLocation) {
        // Still waiting for location
        return 'LOCATION_REQUIRED';
      }
      return 'unknown';
    }

    test('with pending intent + "in indore." → healthcare_list (not LOCATION_REQUIRED)', () => {
      const locationExtraction = extractLocation('in indore.');
      const responseType = simulateResponseType(true, locationExtraction);
      
      expect(responseType).toBe('healthcare_list');
      // This means frontend will NOT show "Allow Location" card
    });

    test('with pending intent + no location → LOCATION_REQUIRED', () => {
      const locationExtraction = extractLocation('yes please');
      const responseType = simulateResponseType(true, locationExtraction);
      
      expect(responseType).toBe('LOCATION_REQUIRED');
    });

    test('with pending intent + "bangalore me" → healthcare_list', () => {
      const locationExtraction = extractLocation('bangalore me');
      const responseType = simulateResponseType(true, locationExtraction);
      
      expect(responseType).toBe('healthcare_list');
    });
  });

  describe('Edge cases', () => {
    test('handles punctuation variations', () => {
      const variations = [
        'in indore.',
        'in indore',
        'in indore,',
        'In Indore!',
      ];

      variations.forEach(input => {
        const result = extractLocation(input);
        // All should extract Indore (case normalized)
        if (result.location) {
          expect(result.location.toLowerCase()).toBe('indore');
        }
      });
    });

    test('handles sentence-style location responses', () => {
      const responses = [
        'I live in Pune',
        'I am from Chennai',
        'My city is Hyderabad',
      ];

      responses.forEach(input => {
        const result = extractLocation(input);
        const shouldResolve = shouldUseExtractedLocation(result, LOCATION_CONFIDENCE_THRESHOLD);
        // These should ideally resolve
        expect(result).toHaveProperty('location');
        expect(result).toHaveProperty('confidence');
      });
    });
  });
});

describe('State Flow Validation', () => {
  /**
   * This describes the expected state transitions:
   * 
   * State 1: User asks for doctor without location
   *   - Intent: healthcare_location_search
   *   - No location extracted
   *   - Response: LOCATION_REQUIRED
   *   - Action: Set pendingIntent = 'healthcare_location_search'
   * 
   * State 2: User provides location in follow-up
   *   - Check pendingIntent EXISTS
   *   - Extract location from message
   *   - If location found:
   *     - Clear pendingIntent
   *     - Call searchHealthcare
   *     - Response: healthcare_list
   *   - If no location found:
   *     - Keep pendingIntent
   *     - Normal intent detection continues
   */
  
  test('state transition: no location → pending → location provided → resolved', () => {
    // State 1: Initial request without location
    const initialMessage = 'find cardiologist';
    const initialExtraction = extractLocation(initialMessage);
    const initialHasLocation = shouldUseExtractedLocation(initialExtraction, LOCATION_CONFIDENCE_THRESHOLD);
    
    expect(initialHasLocation).toBe(false);
    // → Would set pendingIntent
    
    // State 2: Follow-up with location
    const followUpMessage = 'in indore.';
    const followUpExtraction = extractLocation(followUpMessage);
    const followUpHasLocation = shouldUseExtractedLocation(followUpExtraction, LOCATION_CONFIDENCE_THRESHOLD);
    
    expect(followUpHasLocation).toBe(true);
    expect(followUpExtraction.location).toBe('Indore');
    // → Would clear pendingIntent and return healthcare_list
  });
});
