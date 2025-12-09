import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from "react-error-boundary";
import "@github/spark/spark"

import App from './App.tsx'
import { ErrorFallback } from './ErrorFallback.tsx'
import { ThemeProvider } from './lib/theme/theme-provider'

// SCALE: Initialize monitoring
import './lib/monitoring';

// Import Nunito Sans Medium (500) and Bold (700) fonts
import '@fontsource/nunito-sans/500.css';
import '@fontsource/nunito-sans/700.css';

import "./main.css"
import "./styles/theme.css"
import "./index.css"
import "leaflet/dist/leaflet.css"

// Patch v2.0.1: Register service worker for offline queue
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Service worker registration failed:', error);
    });
  });
}

// Handle SPA redirect from 404.html (GitHub Pages)
// Validate path to prevent open redirect vulnerabilities
const redirectPath = sessionStorage.getItem('redirect_path');
if (redirectPath) {
  sessionStorage.removeItem('redirect_path');
  try {
    // Decode and validate to catch encoded malicious characters
    const decodedPath = decodeURIComponent(redirectPath);
    // Only allow relative paths starting with / (not just /) and no protocol/external URLs
    const isValidPath = decodedPath !== '/' &&
      decodedPath.startsWith('/') && 
      !decodedPath.includes('//') && 
      !decodedPath.includes(':') &&
      !/[<>"']/.test(decodedPath);
    if (isValidPath) {
      // Use original path to preserve legitimate URL encoding
      window.history.replaceState(null, '', redirectPath);
    }
  } catch {
    // If decoding fails, ignore the redirect path
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <ThemeProvider>
      <App />
    </ThemeProvider>
   </ErrorBoundary>
)
