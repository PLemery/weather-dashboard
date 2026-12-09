import '@testing-library/jest-dom'

// Mock navigator.geolocation for the jsdom environment
const mockGeolocation = {
  getCurrentPosition: vi.fn(),
  watchPosition: vi.fn(),
  clearWatch: vi.fn(),
}

// Server-side suites run in the node environment, which has no navigator on Node 20
if (typeof navigator !== 'undefined') {
  Object.defineProperty(global.navigator, 'geolocation', {
    value: mockGeolocation,
    writable: true,
    configurable: true,
  })
}
