import React from 'react';

export const HOSPITABLE_WIDGET_SRC = 'https://cdn.hsptb.com/direct-booking-widget/widget-loader.prod.js';
export const HOSPITABLE_SITE_UUID = 'a3862040-ce47-41ab-a73f-cf0e553e3335';
export const HOSPITABLE_PROPERTY_ID = '2586926';
export const HOSPITABLE_THEME = 'multi';
export const HOSPITABLE_WIDGET_URL = `https://booking.hospitable.com/widget/${HOSPITABLE_SITE_UUID}/${HOSPITABLE_PROPERTY_ID}`;

const WIDGET_FRAME_ID = 'booking-iframe';
const WIDGET_INLINE_ID = 'hospitable-booking-widget';
const WIDGET_WAIT_MS = 3500;

function widgetNode() {
  return document.getElementById(WIDGET_FRAME_ID) || document.getElementById(WIDGET_INLINE_ID);
}

function applyWidgetAttributes(script) {
  script.src = HOSPITABLE_WIDGET_SRC;
  script.setAttribute('data-site-uuid', HOSPITABLE_SITE_UUID);
  script.setAttribute('data-property-id', HOSPITABLE_PROPERTY_ID);
  script.setAttribute('data-theme', HOSPITABLE_THEME);
}

function widgetIsMounted(host) {
  const widget = widgetNode();
  return Boolean(widget && host.contains(widget));
}

function injectLoaderScript(host) {
  host.querySelectorAll(`script[src="${HOSPITABLE_WIDGET_SRC}"]`).forEach((script) => {
    script.remove();
  });

  const script = document.createElement('script');
  applyWidgetAttributes(script);
  host.appendChild(script);
  return script;
}

function BookingWidget() {
  const hostRef = React.useRef(null);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return undefined;
    }

    let cancelled = false;
    let timeoutId = 0;

    const remountIfNeeded = () => {
      if (cancelled || widgetIsMounted(host)) {
        return;
      }
      injectLoaderScript(host);
    };

    if (!host.querySelector(`script[src="${HOSPITABLE_WIDGET_SRC}"]`)) {
      injectLoaderScript(host);
    }

    const onReady = () => {
      if (!cancelled && !widgetIsMounted(host)) {
        remountIfNeeded();
      }
    };

    window.addEventListener('hospitable:widget-loader:ready', onReady);
    timeoutId = window.setTimeout(remountIfNeeded, WIDGET_WAIT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.removeEventListener('hospitable:widget-loader:ready', onReady);
    };
  }, []);

  return (
    <div className="scroll-mt-28">
      <div
        ref={hostRef}
        id="hospitable-widget-host"
        className="hospitable-widget-host w-full overflow-hidden rounded-3xl border border-[#e7e5e4] bg-[#fafaf9] p-2 sm:p-4"
        suppressHydrationWarning
      >
        <script
          src={HOSPITABLE_WIDGET_SRC}
          data-site-uuid={HOSPITABLE_SITE_UUID}
          data-property-id={HOSPITABLE_PROPERTY_ID}
          data-theme={HOSPITABLE_THEME}
        />
        <noscript>
          <p className="px-4 py-6 text-center text-[#57534e]">
            <a className="text-[#8b5e34] underline" href={HOSPITABLE_WIDGET_URL}>
              Check availability and book your stay
            </a>
          </p>
        </noscript>
      </div>
    </div>
  );
}

export default BookingWidget;
