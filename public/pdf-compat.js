// Check for PDFjs Worker compatibility
if (typeof window !== 'undefined') {
  // Create a global pdfjsWorker object if it doesn't exist
  window.pdfjsWorker = window.pdfjsWorker || {};
  
  // Add compatibility properties if missing
  if (window.pdfjsWorker && !window.pdfjsWorker.sendWithPromise) {
    window.pdfjsWorker.sendWithPromise = function(action, data) {
      console.log('Polyfill for sendWithPromise called with', action);
      return Promise.resolve({});
    };
  }
}
