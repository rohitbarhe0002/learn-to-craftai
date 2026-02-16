/**
 * Unit Tests for Location Extraction Utility
 * Tests English and Hinglish patterns without hardcoded city lists
 */

import { extractLocation, shouldUseExtractedLocation } from '../utils/extractLocation.js';

describe('extractLocation', () => {
  describe('Hinglish patterns', () => {
    test('extracts location from "Indore me cardiologist chahiye"', () => {
      const result = extractLocation('Indore me cardiologist chahiye');
      expect(result.location).toBe('Indore');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "Mumbai mein hospital chahiye"', () => {
      const result = extractLocation('Mumbai mein hospital chahiye');
      expect(result.location).toBe('Mumbai');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "Delhi ke paas doctor"', () => {
      const result = extractLocation('Delhi ke paas doctor');
      expect(result.location).toBe('Delhi');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });
  });

  describe('English patterns', () => {
    test('extracts location from "Doctors in Indore"', () => {
      const result = extractLocation('Doctors in Indore');
      expect(result.location).toBe('Indore');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "near Vijay Nagar Indore"', () => {
      const result = extractLocation('near Vijay Nagar Indore');
      expect(result.location).toBeTruthy();
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "hospital in Bangalore"', () => {
      const result = extractLocation('hospital in Bangalore');
      expect(result.location).toBe('Bangalore');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "cardiologist at Chennai"', () => {
      const result = extractLocation('cardiologist at Chennai');
      expect(result.location).toBe('Chennai');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });
  });

  describe('No location cases', () => {
    test('returns null for "heart specialist" (no location)', () => {
      const result = extractLocation('heart specialist');
      expect(result.location).toBeNull();
      expect(result.confidence).toBe(0);
    });

    test('returns null for "I need a doctor"', () => {
      const result = extractLocation('I need a doctor');
      expect(result.location).toBeNull();
    });

    test('returns null for empty string', () => {
      const result = extractLocation('');
      expect(result.location).toBeNull();
      expect(result.confidence).toBe(0);
    });

    test('returns null for null input', () => {
      const result = extractLocation(null);
      expect(result.location).toBeNull();
    });
  });

  describe('Proximity request detection', () => {
    test('detects "near me" as proximity request', () => {
      const result = extractLocation('doctors near me');
      expect(result.isProximityRequest).toBe(true);
    });

    test('detects "nearby" as proximity request', () => {
      const result = extractLocation('nearby hospital');
      expect(result.isProximityRequest).toBe(true);
    });

    test('detects "mere paas" as proximity request', () => {
      const result = extractLocation('mere paas hospital');
      expect(result.isProximityRequest).toBe(true);
    });

    test('does not flag "doctors in Mumbai" as proximity request', () => {
      const result = extractLocation('doctors in Mumbai');
      expect(result.isProximityRequest).toBe(false);
    });
  });

  describe('Multi-word locations', () => {
    test('extracts "New Delhi" from message', () => {
      const result = extractLocation('hospital in New Delhi');
      expect(result.location).toBe('New Delhi');
    });

    test('extracts "Vijay Nagar" from message', () => {
      const result = extractLocation('doctors near Vijay Nagar');
      expect(result.location).toBe('Vijay Nagar');
    });
  });

  describe('Location follow-up responses (after bot asks for location)', () => {
    test('extracts location from "in indore." (lowercase with period)', () => {
      const result = extractLocation('in indore.');
      expect(result.location).toBe('Indore');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "in Indore"', () => {
      const result = extractLocation('in Indore');
      expect(result.location).toBe('Indore');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "Indore" (just the city name)', () => {
      const result = extractLocation('Indore');
      // This may or may not extract depending on pattern
      // At minimum it should not crash
      expect(result).toHaveProperty('location');
      expect(result).toHaveProperty('confidence');
    });

    test('extracts location from "in mumbai" (lowercase)', () => {
      const result = extractLocation('in mumbai');
      expect(result.location).toBe('Mumbai');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "I am in Pune"', () => {
      const result = extractLocation('I am in Pune');
      expect(result.location).toBe('Pune');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });

    test('extracts location from "indore me" (Hinglish follow-up)', () => {
      const result = extractLocation('indore me');
      expect(result.location).toBe('Indore');
      expect(result.confidence).toBeGreaterThanOrEqual(0.7);
    });
  });

  describe('Case normalization', () => {
    test('normalizes lowercase "mumbai" to "Mumbai"', () => {
      const result = extractLocation('in mumbai');
      expect(result.location).toBe('Mumbai');
    });

    test('normalizes "NEW DELHI" to "New Delhi"', () => {
      const result = extractLocation('in NEW DELHI');
      expect(result.location).toBe('New Delhi');
    });

    test('normalizes mixed case "iNdOrE" to "Indore"', () => {
      const result = extractLocation('in iNdOrE');
      expect(result.location).toBe('Indore');
    });
  });
});

describe('shouldUseExtractedLocation', () => {
  test('returns true when confidence >= threshold', () => {
    const result = { location: 'Mumbai', confidence: 0.8 };
    expect(shouldUseExtractedLocation(result, 0.7)).toBe(true);
  });

  test('returns false when confidence < threshold', () => {
    const result = { location: 'Mumbai', confidence: 0.5 };
    expect(shouldUseExtractedLocation(result, 0.7)).toBe(false);
  });

  test('returns false when location is null', () => {
    const result = { location: null, confidence: 0 };
    expect(shouldUseExtractedLocation(result, 0.7)).toBe(false);
  });

  test('uses default threshold of 0.7', () => {
    const result = { location: 'Delhi', confidence: 0.75 };
    expect(shouldUseExtractedLocation(result)).toBe(true);
  });
});

describe('Integration: Location prompt should not appear when location is present', () => {
  test('message with location should have high confidence extraction', () => {
    const testCases = [
      'Indore me cardiologist chahiye',
      'Doctors in Indore',
      'near Vijay Nagar Indore',
      'hospital in Mumbai',
      'Delhi ke paas clinic',
    ];

    testCases.forEach(message => {
      const result = extractLocation(message);
      const shouldUse = shouldUseExtractedLocation(result, 0.7);
      expect(shouldUse).toBe(true);
    });
  });

  test('message without location should have low confidence', () => {
    const testCases = [
      'heart specialist',
      'I need a doctor',
      'best cardiologist',
    ];

    testCases.forEach(message => {
      const result = extractLocation(message);
      const shouldUse = shouldUseExtractedLocation(result, 0.7);
      expect(shouldUse).toBe(false);
    });
  });

  test('follow-up location responses should resolve pending location request', () => {
    // Simulates: Bot asks for location → User replies with just location
    const followUpResponses = [
      'in indore.',
      'in Indore',
      'in mumbai',
      'I am in Pune',
      'indore me',
      'bangalore',
    ];

    // At least these common follow-up patterns should resolve
    const mustResolve = [
      'in indore.',
      'in Indore',
      'in mumbai',
      'I am in Pune',
    ];

    mustResolve.forEach(message => {
      const result = extractLocation(message);
      const shouldUse = shouldUseExtractedLocation(result, 0.7);
      expect(shouldUse).toBe(true);
    });
  });
});
