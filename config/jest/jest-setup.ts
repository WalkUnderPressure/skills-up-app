import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

Object.assign(global, { TextDecoder, TextEncoder });

// Add for work with @headlessui/react
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
