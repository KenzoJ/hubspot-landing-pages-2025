// Paste this directly into browser console at localhost:3000

// 1. Check all possible template API endpoints
const endpoints = [
  '/api/templates',
  '/templates',
  '/_templates',
  '/_dev-server/templates',
  '/_dev-server/api/templates',
  '/api/project/templates'
];

console.log('=== CHECKING TEMPLATE ENDPOINTS ===');

async function checkEndpoints() {
  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      console.log(`${url}: Status ${res.status}`);

      if (res.ok) {
        const text = await res.text();
        console.log(`Response length: ${text.length}`);

        try {
          const json = JSON.parse(text);
          console.log(`JSON keys:`, Object.keys(json));
          if (json.templates) console.log(`Templates count: ${json.templates.length}`);
          if (Array.isArray(json)) console.log(`Array length: ${json.length}`);
        } catch (e) {
          console.log('Not JSON, first 100 chars:', text.substring(0, 100));
        }
      }
    } catch (error) {
      console.log(`${url}: Error - ${error.message}`);
    }
  }
}

// 2. Monitor network requests
console.log('=== MONITORING NETWORK REQUESTS ===');
const originalFetch = window.fetch;
window.fetch = function(...args) {
  const url = args[0];
  if (typeof url === 'string' && (url.includes('template') || url.includes('api'))) {
    console.log('FETCH REQUEST:', url);
  }
  return originalFetch.apply(this, args);
};

// 3. Check React app structure
console.log('=== CHECKING DOM STRUCTURE ===');
const tables = document.querySelectorAll('table');
console.log(`Found ${tables.length} tables`);

tables.forEach((table, i) => {
  const headers = table.querySelectorAll('th');
  const rows = table.querySelectorAll('tbody tr');
  console.log(`Table ${i}: ${headers.length} headers, ${rows.length} data rows`);

  const headerText = Array.from(headers).map(h => h.textContent);
  console.log(`Headers: ${headerText.join(', ')}`);
});

// 4. Look for React error boundaries or loading states
const errorElements = document.querySelectorAll('[class*="error"], [class*="loading"], [class*="empty"]');
console.log(`Found ${errorElements.length} potential error/loading elements`);

// 5. Check for template-specific elements
const templateElements = document.querySelectorAll('*[id*="template"], *[class*="template"]');
console.log(`Found ${templateElements.length} template-related elements`);

checkEndpoints();