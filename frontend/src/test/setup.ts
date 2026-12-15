import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// テストが1つ終わるたびに、画面と差し替えたものを元に戻す
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
