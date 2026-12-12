'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#F4EFE4', color: '#1C2217', display: 'grid', minHeight: '100vh', placeItems: 'center', margin: 0 }}>
        <div style={{ textAlign: 'center', maxWidth: 420, padding: 24 }}>
          <h1 style={{ fontSize: 28, margin: 0 }}>AgriSathi hit a critical error</h1>
          <p style={{ color: '#5B6453' }}>Reload the page. If it keeps happening, restart the frontend dev server.</p>
          <button onClick={reset} style={{ padding: '10px 18px', borderRadius: 6, border: 0, background: '#2E6B3B', color: '#fff', cursor: 'pointer' }}>
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
