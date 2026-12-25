import {describe,it,expect} from 'vitest';
import {suitabilityScore,scoreLabel,scoreReasons} from './scoring';
describe('activity suitability scoring',()=>{
 it('returns a high score for mild, dry, low-wind conditions',()=>expect(suitabilityScore({temperature:22,precipitation:0,wind:8,humidity:50},'hiking')).toBeGreaterThanOrEqual(80));
 it('reduces score for heavy rain and strong wind',()=>expect(suitabilityScore({temperature:22,precipitation:8,wind:45,humidity:70},'cycling')).toBeLessThan(50));
 it('keeps scores between zero and one hundred',()=>expect(suitabilityScore({temperature:50,precipitation:100,wind:100,humidity:100},'outdoor event')).toBe(0));
 it('uses readable score labels',()=>{expect(scoreLabel(90)).toBe('Excellent');expect(scoreLabel(62)).toBe('Good');expect(scoreLabel(45)).toBe('Fair');expect(scoreLabel(10)).toBe('Poor')});
 it('explains key weather factors',()=>expect(scoreReasons({temperature:20,precipitation:0,wind:10,humidity:50},'hiking')).toContain('Low chance of rain'));
});
