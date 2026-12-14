// What Playwright can drive by touch in each engine (wave 2 open issue 3), named once so every skip
// and note says the same thing. Measured with Playwright 1.61: page.touchscreen has tap() alone; a
// drag or a held touch goes through Chromium's DevTools protocol (Input.dispatchTouchEvent), which
// Firefox and WebKit do not have; WebKit's Touch constructor throws, so a page cannot build one.

/** Why a touch drag (a swipe, a scroll by the finger) runs in Chromium only. */
export const NO_TOUCH_DRAG =
  "a touch drag is driven only through Chromium's DevTools protocol (Input.dispatchTouchEvent): in Firefox and WebKit Playwright's touchscreen has tap() alone"

/** Why a long press (a touch held past 500ms) runs in Chromium only. */
export const NO_TOUCH_HOLD =
  "a held touch is driven only through Chromium's DevTools protocol (Input.dispatchTouchEvent): in Firefox and WebKit Playwright's touchscreen has tap() alone, which lifts at once"
