import { buildSystemPrompt } from './ai-content.ts';

describe('buildSystemPrompt', () => {
  it('mentions the requested level', () => {
    expect(buildSystemPrompt('expert')).toContain('Expert');
  });
});
