/**
 * Extracts a clean 11-character YouTube Video ID from any YouTube URL format
 * (youtu.be, watch?v=, embed/, shorts/, live/) or raw ID.
 */
export function extractYouTubeVideoId(urlOrId?: string): string | null {
  const input = (urlOrId || '').trim();
  if (!input) return null;

  // Raw 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const parsed = new URL(input.startsWith('http') ? input : `https://${input}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id && /^[a-zA-Z0-9_-]{6,}$/.test(id)) return id;
    }

    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{6,}$/.test(vParam)) return vParam;

      const segments = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = segments.findIndex((s) =>
        ['embed', 'shorts', 'live', 'v'].includes(s.toLowerCase())
      );
      if (markerIdx !== -1 && segments[markerIdx + 1]) {
        return segments[markerIdx + 1];
      }
    }
  } catch {
    // Fallback regex parsing
  }

  const regexMatch = input.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/|v\/))([a-zA-Z0-9_-]{6,})/
  );
  return regexMatch ? regexMatch[1] : null;
}

export function getYouTubeEmbedUrl(urlOrId?: string, autoplay = false): string {
  const id = extractYouTubeVideoId(urlOrId) || 'WMghJdWStUk';
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1'
  });
  if (autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function getYouTubeThumbnailUrl(urlOrId?: string): string {
  const id = extractYouTubeVideoId(urlOrId) || 'WMghJdWStUk';
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

export function getYouTubeWatchUrl(urlOrId?: string): string {
  const id = extractYouTubeVideoId(urlOrId) || 'WMghJdWStUk';
  return `https://youtu.be/${id}`;
}
