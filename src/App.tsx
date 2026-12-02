import { useEffect, useReducer } from 'react'
import {
  DIVISION_BY_ZERO_MESSAGE,
  initialState,
  keyToAction,
  reduce,
  type Action,
} from './calc/engine.ts'

type KeyDef = {
  label: string
  ariaLabel: string
  action: Action
  className?: string
  span?: 2
}

const KEYS: KeyDef[] = [
  { label: 'Clear', ariaLabel: 'Clear', action: { type: 'clear' }, className: 'key-util', span: 2 },
  { label: '\u232b', ariaLabel: 'Delete last digit', action: { type: 'backspace' }, className: 'key-util' },
  { label: '\u00f7', ariaLabel: 'Divide', action: { type: 'operator', operator: '/' }, className: 'key-op' },
  { label: '7', ariaLabel: '7', action: { type: 'digit', digit: '7' } },
  { label: '8', ariaLabel: '8', action: { type: 'digit', digit: '8' } },
  { label: '9', ariaLabel: '9', action: { type: 'digit', digit: '9' } },
  { label: '\u00d7', ariaLabel: 'Multiply', action: { type: 'operator', operator: '*' }, className: 'key-op' },
  { label: '4', ariaLabel: '4', action: { type: 'digit', digit: '4' } },
  { label: '5', ariaLabel: '5', action: { type: 'digit', digit: '5' } },
  { label: '6', ariaLabel: '6', action: { type: 'digit', digit: '6' } },
  { label: '\u2212', ariaLabel: 'Subtract', action: { type: 'operator', operator: '-' }, className: 'key-op' },
  { label: '1', ariaLabel: '1', action: { type: 'digit', digit: '1' } },
  { label: '2', ariaLabel: '2', action: { type: 'digit', digit: '2' } },
  { label: '3', ariaLabel: '3', action: { type: 'digit', digit: '3' } },
  { label: '+', ariaLabel: 'Add', action: { type: 'operator', operator: '+' }, className: 'key-op' },
  { label: '0', ariaLabel: '0', action: { type: 'digit', digit: '0' }, span: 2 },
  { label: '.', ariaLabel: 'Decimal point', action: { type: 'decimal' } },
  { label: '=', ariaLabel: 'Equals', action: { type: 'equals' }, className: 'key-eq' },
]

function classes(...parts: Array<string | false | undefined>): string {
  return parts.filter((part): part is string => Boolean(part)).join(' ')
}

function valueClass(display: string, error: boolean): string {
  if (error) return 'value value-error'
  if (display.length >= 15) return 'value value-xs'
  if (display.length >= 11) return 'value value-sm'
  return 'value'
}

export default function App() {
  const [state, dispatch] = useReducer(reduce, undefined, initialState)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const action = keyToAction(event.key)
      if (!action) return
      const ignoreRepeat = event.repeat && action.type !== 'digit' && action.type !== 'backspace'
      event.preventDefault()
      if (ignoreRepeat) return
      dispatch(action)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main className="page">
      <section className="device" aria-label="Calculator">
        <header className="top">
          <h1>Calculator</h1>
        </header>

        <div
          className="screen"
          aria-live={state.error ? 'assertive' : 'polite'}
          aria-atomic="true"
        >
          <p className="expression">{state.expression || '\u00a0'}</p>
          <p className={valueClass(state.display, state.error)}>
            {state.display === DIVISION_BY_ZERO_MESSAGE ? (
              <>
                Cannot divide
                <br />
                by zero
              </>
            ) : (
              state.display
            )}
          </p>
        </div>

        <div className="keys">
          {KEYS.map((def) => {
            const pressed = def.action.type === 'operator' && state.operator === def.action.operator
            return (
              <button
                key={def.ariaLabel}
                type="button"
                className={classes('key', def.className, def.span === 2 && 'key-span-2', pressed && 'is-pressed')}
                aria-label={def.ariaLabel}
                aria-pressed={def.action.type === 'operator' ? pressed : undefined}
                onClick={() => dispatch(def.action)}
              >
                {def.label}
              </button>
            )
          })}
        </div>
      </section>

      <p className="note">
        Keyboard: digits, + − * /, Enter for equals, Backspace to delete, Esc to clear.
      </p>
    </main>
  )
}
