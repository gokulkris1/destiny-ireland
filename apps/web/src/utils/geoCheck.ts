export async function checkGeoAccess(): Promise<boolean> {
  try {
    const res = await fetch('https://cloudflare.com/cdn-cgi/trace');
    const text = await res.text();
    const country = text.match(/loc=([A-Z]{2})/)?.[1];
    return country === 'IN' || country === 'IE' || !country;
  } catch {
    return true;
  }
}
