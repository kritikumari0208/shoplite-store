import { describe, expect, it } from 'vitest'
import { getPageItems } from './pagination'

describe('getPageItems', () => {
  it('shows every page when there are few', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('adds an ellipsis on the right near the start', () => {
    expect(getPageItems(2, 20)).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 20])
  })

  it('adds ellipses on both sides in the middle', () => {
    expect(getPageItems(10, 20)).toEqual([1, 'ellipsis-start', 9, 10, 11, 'ellipsis-end', 20])
  })

  it('adds an ellipsis on the left near the end', () => {
    expect(getPageItems(19, 20)).toEqual([1, 'ellipsis-start', 16, 17, 18, 19, 20])
  })
})
