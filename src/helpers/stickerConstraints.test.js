import getStickerConstraintViolations, {
  getStickerConstraintViolations as namedExport,
  STICKER_MAX_DURATION
} from './stickerConstraints'

describe('getStickerConstraintViolations', () => {
  it('exports the same function as default and named', () => {
    expect(namedExport).toBe(getStickerConstraintViolations)
  })

  it('returns no violations when dimensions are missing', () => {
    expect(getStickerConstraintViolations(null)).toEqual([])
    expect(getStickerConstraintViolations(undefined)).toEqual([])
  })

  it('accepts a valid 512x512 / 30fps / 3s sticker', () => {
    expect(getStickerConstraintViolations({
      width: 512,
      height: 512,
      frameRate: 30,
      duration: 3
    })).toEqual([])
  })

  it('accepts 60fps', () => {
    expect(getStickerConstraintViolations({
      width: 512, height: 512, frameRate: 60, duration: 2
    })).toEqual([])
  })

  it('accepts the 100x100 set thumbnail size', () => {
    expect(getStickerConstraintViolations({
      width: 100, height: 100, frameRate: 30, duration: 1
    })).toEqual([])
  })

  it('accepts non square sizes that keep one side at 512 and the other a multiple of 16 up to 832', () => {
    expect(getStickerConstraintViolations({
      width: 512, height: 832, frameRate: 30, duration: 1
    })).toEqual([])
    expect(getStickerConstraintViolations({
      width: 768, height: 512, frameRate: 30, duration: 1
    })).toEqual([])
  })

  it('flags an invalid framerate', () => {
    let violations = getStickerConstraintViolations({
      width: 512, height: 512, frameRate: 24, duration: 1
    })
    expect(violations).toContain('Framerate must be exactly 30 or 60 FPS')
  })

  it('flags a duration longer than the maximum', () => {
    let violations = getStickerConstraintViolations({
      width: 512, height: 512, frameRate: 30, duration: STICKER_MAX_DURATION + 0.5
    })
    expect(violations).toContain('Duration must not be greater than 3 seconds')
  })

  it('does not flag a duration that is essentially exactly the maximum', () => {
    let violations = getStickerConstraintViolations({
      width: 512, height: 512, frameRate: 30, duration: STICKER_MAX_DURATION + 1e-9
    })
    expect(violations).toEqual([])
  })

  it('flags invalid dimensions', () => {
    let violations = getStickerConstraintViolations({
      width: 256, height: 256, frameRate: 30, duration: 1
    })
    expect(violations).toContain('Dimensions must be 512x512px (or 100x100px for the set thumbnail)')
  })

  it('flags a height that is not a multiple of 16', () => {
    let violations = getStickerConstraintViolations({
      width: 512, height: 520, frameRate: 30, duration: 1
    })
    expect(violations).toContain('Dimensions must be 512x512px (or 100x100px for the set thumbnail)')
  })

  it('can report multiple violations at once', () => {
    let violations = getStickerConstraintViolations({
      width: 256, height: 256, frameRate: 25, duration: 5
    })
    expect(violations.length).toBe(3)
  })
})
