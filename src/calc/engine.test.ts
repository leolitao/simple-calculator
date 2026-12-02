import { describe, expect, it } from 'vitest'
import {
  DIVISION_BY_ZERO_MESSAGE,
  OPERATOR_SYMBOL,
  OverflowError,
  DivisionByZeroError,
  applyOperation,
  formatNumber,
  initialState,
  keyToAction,
  reduce,
  type CalculatorState,
} from './engine.ts'

function press(keys: string, start: CalculatorState = initialState()): CalculatorState {
  return [...keys].reduce((state, key) => {
    const action = keyToAction(key)
    if (!action) throw new Error(`No action for ${JSON.stringify(key)}`)
    return reduce(state, action)
  }, start)
}

describe('applyOperation', () => {
  it('adds, subtracts, multiplies, and divides', () => {
    expect(applyOperation(12, '+', 3)).toBe(15)
    expect(applyOperation(12, '-', 3)).toBe(9)
    expect(applyOperation(12, '*', 3)).toBe(36)
    expect(applyOperation(12, '/', 3)).toBe(4)
  })

  it('keeps decimal results exact for values a person would type', () => {
    expect(applyOperation(0.1, '+', 0.2)).toBe(0.3)
    expect(applyOperation(0.3, '-', 0.1)).toBe(0.2)
    expect(applyOperation(1.5, '*', 2.5)).toBe(3.75)
    expect(applyOperation(10.5, '/', 2)).toBe(5.25)
    expect(applyOperation(5.5, '-', 2.25)).toBe(3.25)
    expect(applyOperation(2, '-', 5)).toBe(-3)
  })

  it('rejects division by zero, including zero divided by zero', () => {
    expect(() => applyOperation(8, '/', 0)).toThrow(DivisionByZeroError)
    expect(() => applyOperation(0, '/', 0)).toThrow(DivisionByZeroError)
    expect(() => applyOperation(-4, '/', 0)).toThrow(DIVISION_BY_ZERO_MESSAGE)
  })

  it('rejects results that are not finite', () => {
    expect(() => applyOperation(1e308, '*', 10)).toThrow(OverflowError)
  })
})

describe('formatNumber', () => {
  it('hides binary floating-point noise and keeps ordinary decimals', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
    expect(formatNumber(1 / 3)).toBe('0.333333333333')
    expect(formatNumber(-0)).toBe('0')
  })

  it('uses scientific notation for very large or very small numbers', () => {
    expect(formatNumber(1e16)).toBe('1e+16')
    expect(formatNumber(1e-7)).toBe('1e-7')
  })
})

describe('reduce', () => {
  it('shows the expression while typing and the result after equals', () => {
    const typing = press('12+3')
    expect(typing.display).toBe('3')
    expect(typing.expression).toBe('12 + 3')

    const result = press('=', typing)
    expect(result.display).toBe('15')
    expect(result.expression).toBe('12 + 3 =')
  })

  it('evaluates each operation, including decimals and a negative result', () => {
    expect(press('10-2.5=').display).toBe('7.5')
    expect(press('1.5*2=').display).toBe('3')
    expect(press('7.5/2=').display).toBe('3.75')
    expect(press('0.1+0.2=').display).toBe('0.3')
    expect(press('0.3-0.1=').display).toBe('0.2')
    expect(press('2-5=').display).toBe('-3')
    expect(press('2-5=+1=').display).toBe('-2')
  })

  it('runs chained operations as each operator is pressed', () => {
    const state = press('2+3*4=')
    expect(state.display).toBe('20')
    expect(state.expression).toBe(`5 ${OPERATOR_SYMBOL['*']} 4 =`)
  })

  it('replaces a pending operator when the next number has not been typed', () => {
    const state = press('5+-')
    expect(state.display).toBe('5')
    expect(state.operator).toBe('-')
    expect(state.expression).toBe(`5 ${OPERATOR_SYMBOL['-']}`)
  })

  it('shows a division-by-zero error and still accepts the next calculation', () => {
    const failed = press('8/0=')
    expect(failed.error).toBe(true)
    expect(failed.display).toBe(DIVISION_BY_ZERO_MESSAGE)
    expect(failed.expression).toBe(`8 ${OPERATOR_SYMBOL['/']} 0 =`)

    const continued = press('4+1=', failed)
    expect(continued.error).toBe(false)
    expect(continued.display).toBe('5')
    expect(continued.expression).toBe('4 + 1 =')
  })

  it('shows the division-by-zero error if the next key is another operator', () => {
    const failed = press('8/0+')
    expect(failed.error).toBe(true)
    expect(failed.display).toBe(DIVISION_BY_ZERO_MESSAGE)
  })

  it('does not throw when dividing zero by zero', () => {
    expect(() => press('0/0=')).not.toThrow()
    expect(press('0/0=').display).toBe(DIVISION_BY_ZERO_MESSAGE)
  })

  it('clears back to zero', () => {
    const state = reduce(press('12+3'), { type: 'clear' })
    expect(state).toEqual(initialState())
    expect(reduce(press('8/0='), { type: 'clear' })).toEqual(initialState())
  })

  it('ignores a second decimal point, extra leading zeros, and digits past the limit', () => {
    expect(press('1.2.3').display).toBe('1.23')
    expect(press('0005').display).toBe('5')
    expect(press('1234567890123').display).toBe('123456789012')
  })

  it('deletes the last typed digit and leaves a finished result alone', () => {
    const typed = reduce(press('123'), { type: 'backspace' })
    expect(typed.display).toBe('12')

    const cleared = reduce(press('7'), { type: 'backspace' })
    expect(cleared.display).toBe('0')
    expect(cleared.replace).toBe(true)

    const result = reduce(press('2+2='), { type: 'backspace' })
    expect(result.display).toBe('4')
  })

  it('continues from the previous result', () => {
    expect(press('2+3=*4=').display).toBe('20')
  })

  it('does not mutate the previous state', () => {
    const start = initialState()
    const snapshot = { ...start }
    reduce(start, { type: 'digit', digit: '4' })
    expect(start).toEqual(snapshot)
  })
})

describe('keyToAction', () => {
  it('maps calculator keys and ignores everything else', () => {
    expect(keyToAction('4')).toEqual({ type: 'digit', digit: '4' })
    expect(keyToAction('.')).toEqual({ type: 'decimal' })
    expect(keyToAction(',')).toEqual({ type: 'decimal' })
    expect(keyToAction('+')).toEqual({ type: 'operator', operator: '+' })
    expect(keyToAction('-')).toEqual({ type: 'operator', operator: '-' })
    expect(keyToAction('*')).toEqual({ type: 'operator', operator: '*' })
    expect(keyToAction('x')).toEqual({ type: 'operator', operator: '*' })
    expect(keyToAction('/')).toEqual({ type: 'operator', operator: '/' })
    expect(keyToAction('Enter')).toEqual({ type: 'equals' })
    expect(keyToAction('=')).toEqual({ type: 'equals' })
    expect(keyToAction('Escape')).toEqual({ type: 'clear' })
    expect(keyToAction('Backspace')).toEqual({ type: 'backspace' })
    expect(keyToAction('a')).toBeNull()
  })
})
