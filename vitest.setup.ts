import '@testing-library/jest-dom/vitest';

// Prevent jsdom navigation errors from anchor clicks in export tests
const originalClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function click(this: HTMLAnchorElement) {
  if (this.href?.startsWith('blob:')) {
    return;
  }
  return originalClick.call(this);
};

if (!Blob.prototype.text) {
  Object.defineProperty(Blob.prototype, 'text', {
    value: function text(this: Blob): Promise<string> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(this);
      });
    },
    writable: true,
    configurable: true,
  });
}

// jsdom >= 31 implements URL.createObjectURL/revokeObjectURL against its own
// Blob internals, but vitest's jsdom environment exposes Node's Blob to the
// test code, so the call throws ("Cannot read properties of undefined
// (reading '_buffer')"). The exporter tests stub the canvas/Image/toBlob
// plumbing, so the fake URL string is never fetched. The stubs must be
// unconditional: under vitest the methods exist (jsdom's own) yet still throw.
Object.defineProperty(URL, 'createObjectURL', {
  value: () => 'blob:mock-object-url',
  writable: true,
  configurable: true,
});
Object.defineProperty(URL, 'revokeObjectURL', {
  value: () => {},
  writable: true,
  configurable: true,
});
