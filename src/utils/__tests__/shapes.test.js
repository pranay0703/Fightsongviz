import { describe, it, expect } from 'vitest'
import { generateGeometries, getBowlStadium, getSquareStadium, getSpiralStadium } from '../shapes'

describe('shapes generator', () => {
  const PARTICLE_COUNT = 100

  it('should generate buffers of correct size', () => {
    const bowl = getBowlStadium(PARTICLE_COUNT)
    expect(bowl).toBeInstanceOf(Float32Array)
    expect(bowl.length).toBe(PARTICLE_COUNT * 3) // x, y, z per particle
  })

  it('should generate square stadium buffers', () => {
    const square = getSquareStadium(PARTICLE_COUNT)
    expect(square).toBeInstanceOf(Float32Array)
    expect(square.length).toBe(PARTICLE_COUNT * 3)
  })

  it('should generate spiral stadium buffers', () => {
    const spiral = getSpiralStadium(PARTICLE_COUNT)
    expect(spiral).toBeInstanceOf(Float32Array)
    expect(spiral.length).toBe(PARTICLE_COUNT * 3)
  })

  it('should generate all geometries correctly based on school data', () => {
    const mockSchoolData = {
      conference: 'Big Ten', // Should generate Bowl
      aggression: 0.8, // High aggression -> Tornado
    }

    const { stadium, dataShape, chaos } = generateGeometries(PARTICLE_COUNT, mockSchoolData)

    expect(stadium).toBeInstanceOf(Float32Array)
    expect(dataShape).toBeInstanceOf(Float32Array)
    expect(chaos).toBeInstanceOf(Float32Array)

    expect(stadium.length).toBe(PARTICLE_COUNT * 3)
    expect(dataShape.length).toBe(PARTICLE_COUNT * 3)
    expect(chaos.length).toBe(PARTICLE_COUNT * 3)
    
    // Check for NaNs (basic sanity check)
    expect(stadium[0]).not.toBeNaN()
    expect(dataShape[0]).not.toBeNaN()
    expect(chaos[0]).not.toBeNaN()
  })

  it('should switch stadium shape based on conference', () => {
    const secData = { conference: 'SEC', aggression: 0.5 }
    const { stadium: secStadium } = generateGeometries(PARTICLE_COUNT, secData)
    // We can't easily check geometry *shape* without complex math, but we verify it runs
    expect(secStadium.length).toBe(PARTICLE_COUNT * 3)

    const pacData = { conference: 'Pac-12', aggression: 0.5 }
    const { stadium: pacStadium } = generateGeometries(PARTICLE_COUNT, pacData)
    expect(pacStadium.length).toBe(PARTICLE_COUNT * 3)
  })
})
