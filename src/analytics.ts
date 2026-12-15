declare global {
  interface Window {
    courseAnalytics?: {
      editedShaderRun(preset: { experiment?: string; folder?: string }, result: 'ok' | 'error'): void;
    };
  }
}

// Public PostHog project settings. Empty values keep analytics disabled.
(() => {
  const projectToken = 'phc_ut6W4zDZHmmvRP82r98omWTSuQewGh9uxGwm7KnRkuR7';
  const ingestHost = 'https://us.i.posthog.com';
  if (!projectToken || !ingestHost || location.hostname !== 'shaders.work' || window.self !== window.top)
    return;

  if (document.documentElement.dataset.redirecting) return;
  const language = document.documentElement.lang;
  const visitorKey = 'course.analytics.visitor';
  let visitorId: string;
  try {
    visitorId = localStorage.getItem(visitorKey) || crypto.randomUUID();
    localStorage.setItem(visitorKey, visitorId);
  } catch {
    visitorId = crypto.randomUUID();
  }

  function capture(event: string, properties: Record<string, unknown>) {
    const payload = {
      api_key: projectToken,
      event,
      distinct_id: visitorId,
      properties: { language, $process_person_profile: false, ...properties },
    };
    // A small keepalive request also works when a link navigates the current tab.
    fetch(new URL('/i/v0/e/', ingestHost), {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    }).catch(() => {});
  }

  if (['/', '/index.html', '/en', '/en/', '/en/index.html'].includes(location.pathname)) {
    capture('homepage_viewed', {});
  }

  const coursePath = location.pathname.replace(/^\/en\//, '/');
  if (/^\/lessons\/playground(?:\/en)?(?:\/index\.html|\/)?$/.test(coursePath)) {
    // Legacy English links redirect before displaying the playground.
    const redirectsToEnglish = language !== 'en' && new URLSearchParams(location.search).get('lang') === 'en';
    if (!redirectsToEnglish) {
      const referrer = document.referrer ? new URL(document.referrer) : null;
      const entrySource = !referrer
        ? 'direct_or_unknown'
        : referrer.origin === location.origin
          ? 'internal'
          : 'external';
      capture('playground_viewed', { entry_source: entrySource });
    }
  }

  const lesson = coursePath.match(/^\/lessons\/(\d+)-[^/]+\/(?:en\/)?(?:index\.html)?$/);
  const lessonProperties = lesson ? { lesson_number: lesson[1] } : {};
  if (lesson) capture('lesson_viewed', lessonProperties);

  function trackCourseLink(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    if (event.type === 'auxclick' && event.button !== 1) return;
    if (event.target.closest('.github-link')) {
      capture('github_clicked', {
        page_path: location.pathname,
        ...lessonProperties,
      });
    } else if (lesson && event.target.closest('.playground-nav, .playground-link')) {
      capture('playground_opened', lessonProperties);
    }
  }
  document.addEventListener('click', trackCourseLink);
  document.addEventListener('auxclick', trackCourseLink);

  window.courseAnalytics = {
    editedShaderRun(preset, result) {
      capture('edited_shader_run', {
        example_id: preset.experiment || preset.folder,
        lesson_number: preset.folder?.slice(0, 2),
        compile_result: result,
      });
    },
  };
})();
