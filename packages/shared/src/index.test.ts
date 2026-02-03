import { describe, it, expect } from '@jest/globals';
import * as shared from './index';

describe('Shared Package', () => {
  it('should export modules', () => {
    expect(shared).toBeDefined();
  });
});
