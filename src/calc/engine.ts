/** Significant digits kept so binary float noise does not show up (0.1 + 0.2). */
const SIGNIFICANT_DIGITS = 12

/** Digits a person can type before the entry stops growing. */
const MAX_INPUT_DIGITS = 12

export const DIVISION_BY_ZERO_MESSAGE = 'Cannot divide by zero'
export const OVERFLOW_MESSAGE = 'Number is too large'

export type Operator = '+' | '-' | '*' | '/'

export const OPERATOR_SYMBOL: Record<Operator, string> = {
  '+': '+',
  '-': '\u2212',
  '*': '\u00d7',
  '/': '\u00f7',
}

export type CalculatorState = {
  /** Current entry, result, or error message. */
  display: string
  /** Expression in progress, such as "12 + 3" or "8 ÷ 0 =". */
  expression: string
  /** Left-hand value waiting for the next operand. */
  stored: number | null
  operator: Operator | null
  /** When true, the next digit starts a new entry. */
  replace: boolean
  error: boolean
}

export type Action =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' }

export class DivisionByZeroError extends Error {
  constructor() {
    super(DIVISION_BY_ZERO_MESSAGE)
    this.name = 'DivisionByZeroError'
  }
}

export class OverflowError extends Error {
  constructor() {
    super(OVERFLOW_MESSAGE)
    this.name = 'OverflowError'
  }
}

export function initialState(): CalculatorState {
  return {
    display: '0',
    expression: '',
    stored: null,
    operator: null,
    replace: true,
    error: false,
  }
}

export function applyOperation(left: number, operator: Operator, right: number): number {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new OverflowError()
  }

  let value: number
  switch (operator) {
    case '+':
      value = left + right
      break
    case '-':
      value = left - right
      break
    case '*':
      value = left * right
      break
    case '/':
      if (right === 0) throw new DivisionByZeroError()
      value = left / right
      break
    default: {
      const unknown: never = operator
      throw new Error(`Unknown operator: ${String(unknown)}`)
    }
  }

  if (!Number.isFinite(value)) throw new OverflowError()
  return roundResult(value)
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return OVERFLOW_MESSAGE
  const normalized = Object.is(value, -0) ? 0 : roundResult(value)
  const absolute = Math.abs(normalized)
  if (absolute !== 0 && (absolute >= 1e15 || absolute < 1e-6)) {
    return normalized.toExponential(6).replace(/\.?0+e/, 'e')
  }
  return String(normalized)
}

export function keyToAction(key: string): Action | null {
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: key }
  if (key === '.' || key === ',') return { type: 'decimal' }
  if (key === '+') return { type: 'operator', operator: '+' }
  if (key === '-') return { type: 'operator', operator: '-' }
  if (key === '*' || key === 'x' || key === 'X') return { type: 'operator', operator: '*' }
  if (key === '/') return { type: 'operator', operator: '/' }
  if (key === 'Enter' || key === '=') return { type: 'equals' }
  if (key === 'Escape' || key === 'Delete' || key === 'c' || key === 'C') {
    return { type: 'clear' }
  }
  if (key === 'Backspace') return { type: 'backspace' }
  return null
}

export function reduce(state: CalculatorState, action: Action): CalculatorState {
  switch (action.type) {
    case 'clear':
      return initialState()
    case 'digit':
      return inputDigit(state, action.digit)
    case 'decimal':
      return inputDecimal(state)
    case 'backspace':
      return backspace(state)
    case 'operator':
      return inputOperator(state, action.operator)
    case 'equals':
      return inputEquals(state)
    default: {
      const unknown: never = action
      throw new Error(`Unknown action: ${JSON.stringify(unknown)}`)
    }
  }
}

function roundResult(value: number): number {
  const rounded = Number(value.toPrecision(SIGNIFICANT_DIGITS))
  return Object.is(rounded, -0) ? 0 : rounded
}

function digitCount(display: string): number {
  return display.replace(/[^0-9]/g, '').length
}

function appendDigit(display: string, digit: string, replace: boolean): string {
  if (replace || display === '0') return digit
  if (digitCount(display) >= MAX_INPUT_DIGITS) return display
  return display + digit
}

function appendDecimal(display: string, replace: boolean): string {
  if (replace) return '0.'
  if (display.includes('.')) return display
  if (digitCount(display) >= MAX_INPUT_DIGITS) return display
  return `${display}.`
}

function pendingExpression(state: CalculatorState, entry: string, replace: boolean): string {
  if (state.stored === null || state.operator === null) return ''
  const left = formatNumber(state.stored)
  const symbol = OPERATOR_SYMBOL[state.operator]
  if (replace) return `${left} ${symbol}`
  return `${left} ${symbol} ${entry}`
}

function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (!/^[0-9]$/.test(digit)) return state
  if (state.error) {
    return { ...initialState(), display: digit, replace: false }
  }
  const display = appendDigit(state.display, digit, state.replace)
  return {
    ...state,
    display,
    replace: false,
    expression: pendingExpression(state, display, false),
  }
}

function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.error) {
    return { ...initialState(), display: '0.', replace: false }
  }
  const display = appendDecimal(state.display, state.replace)
  return {
    ...state,
    display,
    replace: false,
    expression: pendingExpression(state, display, false),
  }
}

function backspace(state: CalculatorState): CalculatorState {
  if (state.error) return initialState()
  if (state.replace) return state
  const next = state.display.slice(0, -1)
  if (next === '' || next === '-') {
    return {
      ...state,
      display: '0',
      replace: true,
      expression: pendingExpression(state, '0', true),
    }
  }
  return {
    ...state,
    display: next,
    expression: pendingExpression(state, next, false),
  }
}

function inputOperator(state: CalculatorState, operator: Operator): CalculatorState {
  if (state.error) {
    return {
      ...initialState(),
      stored: 0,
      operator,
      replace: true,
      expression: `${formatNumber(0)} ${OPERATOR_SYMBOL[operator]}`,
    }
  }

  if (state.stored !== null && state.operator !== null && !state.replace) {
    const applied = safeApply(state)
    if (!applied.ok) return failed(state, applied.message)
    return {
      display: formatNumber(applied.value),
      expression: `${formatNumber(applied.value)} ${OPERATOR_SYMBOL[operator]}`,
      stored: applied.value,
      operator,
      replace: true,
      error: false,
    }
  }

  const current = Number(state.display)
  if (!Number.isFinite(current)) return state
  return {
    display: formatNumber(current),
    expression: `${formatNumber(current)} ${OPERATOR_SYMBOL[operator]}`,
    stored: current,
    operator,
    replace: true,
    error: false,
  }
}

function inputEquals(state: CalculatorState): CalculatorState {
  if (state.error || state.stored === null || state.operator === null) return state
  const applied = safeApply(state)
  if (!applied.ok) return failed(state, applied.message)
  const right = Number(state.display)
  return {
    display: formatNumber(applied.value),
    expression: `${formatNumber(state.stored)} ${OPERATOR_SYMBOL[state.operator]} ${formatNumber(right)} =`,
    stored: null,
    operator: null,
    replace: true,
    error: false,
  }
}

function failed(state: CalculatorState, message: string): CalculatorState {
  const right = Number(state.display)
  const rightText = Number.isFinite(right) ? formatNumber(right) : state.display
  const left = state.stored === null ? '' : formatNumber(state.stored)
  const symbol = state.operator === null ? '' : OPERATOR_SYMBOL[state.operator]
  const expression = left && symbol ? `${left} ${symbol} ${rightText} =` : ''
  return {
    display: message,
    expression,
    stored: null,
    operator: null,
    replace: true,
    error: true,
  }
}

function safeApply(
  state: CalculatorState,
): { ok: true; value: number } | { ok: false; message: string } {
  if (state.stored === null || state.operator === null) {
    return { ok: false, message: 'Invalid number' }
  }
  try {
    return {
      ok: true,
      value: applyOperation(state.stored, state.operator, Number(state.display)),
    }
  } catch (error) {
    if (error instanceof DivisionByZeroError || error instanceof OverflowError) {
      return { ok: false, message: error.message }
    }
    throw error
  }
}
