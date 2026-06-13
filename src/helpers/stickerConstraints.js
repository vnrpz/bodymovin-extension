/*
 * Telegram animated sticker (.tgs) requirements.
 *
 * These rules mirror the validation done after a render in
 * `bundle/jsx/dataManager.jsx` (saveData). Keeping a pure, front-end copy lets
 * the UI warn the user *before* they spend time rendering a composition that
 * Telegram will reject. If you change a rule here, update dataManager.jsx too.
 *
 * Only composition level constraints (dimensions, framerate, duration) can be
 * evaluated up front, since the layer/shape level checks require the rendered
 * data. The final render still performs the full validation.
 */

export const STICKER_MAX_DURATION = 3.0
export const STICKER_VALID_FRAMERATES = [30, 60]

// Floating point guard so a composition that is exactly 3s (but stored as
// 3.0000001 because of frame math) is not flagged.
const DURATION_EPSILON = 1e-6

function isValidStickerSize(width, height) {
  if (width === 100 && height === 100) {
    return true
  }
  if (width === 512 && height >= 512 && height <= 832 && height % 16 === 0) {
    return true
  }
  if (height === 512 && width >= 512 && width <= 832 && width % 16 === 0) {
    return true
  }
  return false
}

/**
 * Returns a list of human readable reasons why a composition does not meet the
 * Telegram animated sticker requirements. An empty array means the composition
 * is valid (as far as composition level checks can tell).
 *
 * @param {{width:number, height:number, frameRate:number, duration:number}} dimensions
 * @returns {string[]}
 */
export function getStickerConstraintViolations(dimensions) {
  if (!dimensions) {
    return []
  }

  let { width, height, frameRate, duration } = dimensions
  let violations = []

  if (frameRate != null && STICKER_VALID_FRAMERATES.indexOf(frameRate) === -1) {
    violations.push('Framerate must be exactly 30 or 60 FPS')
  }

  if (duration != null && duration > STICKER_MAX_DURATION + DURATION_EPSILON) {
    violations.push('Duration must not be greater than 3 seconds')
  }

  if (width != null && height != null && !isValidStickerSize(width, height)) {
    violations.push('Dimensions must be 512x512px (or 100x100px for the set thumbnail)')
  }

  return violations
}

export default getStickerConstraintViolations
