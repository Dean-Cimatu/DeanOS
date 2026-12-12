import { useState, useRef, useEffect } from 'react'
import { Icon } from '../os/Icon'
import { currentUserName } from '../../hooks/useProfile'

const initialCode = (user: string) => `// hello_world.js, DeanOS v2.1.0
// A simple greeting from the OS kernel.

function greet(name) {
  const hour = new Date().getHours()
  const period =
    hour < 12 ? 'Good morning' :
    hour < 18 ? 'Good afternoon' :
                'Good evening'
  return \`\${period}, \${name}! Welcome to DeanOS.\`
}

const user = '${user}'
console.log(greet(user))
console.log('DeanOS v2.1.0, all systems nominal.')
console.log(\`Loaded at: \${new Date().toLocaleTimeString()}\`)
`

interface LogLine {
  text: string
  type: 'log' | 'error' | 'info'
}

const KEYWORDS = ['function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'new', 'class', 'import', 'export', 'from', 'of', 'in']
const BUILTINS = ['console', 'Date', 'Math', 'JSON', 'Array', 'Object', 'String', 'Number', 'Boolean', 'undefined', 'null', 'true', 'false']

function highlight(code: string): React.ReactNode {
  const lines = code.split('\n')
  return lines.map((line, li) => {
    // Simple tokenizer: comments, strings, keywords, builtins, numbers
    const parts: { text: string; color: string }[] = []
    let i = 0

    while (i < line.length) {
      // Single-line comment
      if (line[i] === '/' && line[i + 1] === '/') {
        parts.push({ text: line.slice(i), color: 'var(--syntax-comment)' })
        i = line.length
        continue
      }
      // Template literal or regular string
      if (line[i] === '`' || line[i] === '"' || line[i] === "'") {
        const q = line[i]
        let j = i + 1
        while (j < line.length && line[j] !== q) {
          if (line[j] === '\\') j++
          j++
        }
        parts.push({ text: line.slice(i, j + 1), color: 'var(--syntax-string)' })
        i = j + 1
        continue
      }
      // Number
      if (/\d/.test(line[i])) {
        let j = i
        while (j < line.length && /[\d.]/.test(line[j])) j++
        parts.push({ text: line.slice(i, j), color: 'var(--syntax-number)' })
        i = j
        continue
      }
      // Identifier / keyword
      if (/[a-zA-Z_$]/.test(line[i])) {
        let j = i
        while (j < line.length && /[\w$]/.test(line[j])) j++
        const word = line.slice(i, j)
        const color =
          KEYWORDS.includes(word) ? 'var(--syntax-keyword)' :
          BUILTINS.includes(word) ? 'var(--syntax-builtin)' :
          'var(--syntax-plain)'
        parts.push({ text: word, color })
        i = j
        continue
      }
      // Punctuation / whitespace
      parts.push({ text: line[i], color: 'var(--syntax-punct)' })
      i++
    }

    return (
      <div key={li} style={{ lineHeight: '20px', minHeight: '20px' }}>
        {parts.map((p, pi) => (
          <span key={pi} style={{ color: p.color }}>{p.text}</span>
        ))}
      </div>
    )
  })
}

export default function CodeRunner() {
  const [code, setCode]     = useState(() => initialCode(currentUserName()))
  const [output, setOutput] = useState<LogLine[]>([])
  const [hasRun, setHasRun] = useState(false)
  const textareaRef         = useRef<HTMLTextAreaElement>(null)
  const outputRef           = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [output])

  function runCode() {
    const lines: LogLine[] = []
    const fakeConsole = {
      log:   (...args: unknown[]) => lines.push({ text: args.map(String).join(' '), type: 'log' }),
      error: (...args: unknown[]) => lines.push({ text: args.map(String).join(' '), type: 'error' }),
      info:  (...args: unknown[]) => lines.push({ text: args.map(String).join(' '), type: 'info' }),
      warn:  (...args: unknown[]) => lines.push({ text: args.map(String).join(' '), type: 'info' }),
    }
    try {
      // Safe-ish eval within a sandboxed scope
      const fn = new Function('console', code)
      fn(fakeConsole)
    } catch (e) {
      lines.push({ text: `Error: ${e instanceof Error ? e.message : String(e)}`, type: 'error' })
    }
    setOutput(lines)
    setHasRun(true)
  }

  function clearOutput() {
    setOutput([])
    setHasRun(false)
  }

  const lineCount = code.split('\n').length

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      width: '100%', height: '100%',
      backgroundColor: 'var(--color-bg)', fontFamily: 'var(--font-mono)',
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '8px 14px', borderBottom: '1px solid var(--color-raised)',
        backgroundColor: 'var(--color-surface)', flexShrink: 0,
      }}>
        <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', flex: 1 }}>hello_world.js</span>
        <button className="hv-fg hv-bd"
          onClick={clearOutput}
          style={{
            '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)', '--bd': 'var(--color-raised)', '--bd-hover': 'var(--color-muted)',
            padding: '5px 12px', borderRadius: 'var(--radius-window)', borderWidth: '1px', borderStyle: 'solid', 
            background: 'transparent', fontSize: 'var(--text-xs)',
            cursor: 'pointer', fontFamily: 'var(--font-mono)',
            transition: 'color var(--duration-fast), border-color var(--duration-fast)',
          }}
        >
          Clear
        </button>
        <button className="hv-bg"
          onClick={runCode}
          style={{
            '--bg': 'color-mix(in srgb, var(--color-blue) 10%, transparent)', '--bg-hover': 'color-mix(in srgb, var(--color-blue) 20%, transparent)',
            padding: '5px 14px', borderRadius: 'var(--radius-control)', border: '1px solid var(--color-blue)',
            color: 'var(--color-blue)', fontSize: 'var(--text-xs)',
            cursor: 'pointer', fontFamily: 'var(--font-mono)',
            fontWeight: 600, transition: 'background var(--duration-fast)',
            display: 'flex', alignItems: 'center', gap: '4px',
          }}
        >
          <Icon name="play" /> Run
        </button>
      </div>

      {/* Editor + output split */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Editor */}
        <div style={{
          flex: 1, position: 'relative', overflow: 'hidden',
          borderRight: '1px solid var(--color-raised)',
        }}>
          {/* Line numbers */}
          <div style={{
            position: 'absolute', top: 0, left: 0, bottom: 0, width: '36px',
            backgroundColor: 'var(--color-surface)', borderRight: '1px solid var(--color-surface)',
            display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
            padding: '14px 6px 14px 0', userSelect: 'none', overflowY: 'hidden',
            zIndex: 1,
          }}>
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i} style={{ fontSize: 'var(--text-sm)', lineHeight: '20px', color: 'var(--color-muted)', minHeight: '20px' }}>
                {i + 1}
              </div>
            ))}
          </div>

          {/* Highlighted code overlay */}
          <div style={{
            position: 'absolute', top: 0, left: '36px', right: 0, bottom: 0,
            padding: '14px 14px 14px 10px',
            fontSize: 'var(--text-sm)', lineHeight: '20px',
            whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            pointerEvents: 'none', userSelect: 'none', zIndex: 1,
            overflowY: 'auto',
          }}>
            {highlight(code)}
          </div>

          {/* Invisible textarea for editing */}
          <textarea
            aria-label="Code editor"
            ref={textareaRef}
            value={code}
            onChange={e => setCode(e.target.value)}
            spellCheck={false}
            style={{
              position: 'absolute', top: 0, left: '36px', right: 0, bottom: 0,
              padding: '14px 14px 14px 10px',
              fontSize: 'var(--text-sm)', lineHeight: '20px',
              fontFamily: 'var(--font-mono)',
              background: 'transparent',
              border: 'none', outline: 'none', resize: 'none',
              color: 'transparent', caretColor: 'var(--color-blue)',
              zIndex: 2, overflowY: 'auto',
            }}
          />
        </div>

        {/* Output panel */}
        <div style={{
          width: '240px', flexShrink: 0,
          display: 'flex', flexDirection: 'column',
          backgroundColor: 'var(--color-bg)',
        }}>
          <div style={{
            padding: '8px 12px', borderBottom: '1px solid var(--color-raised)',
            fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontWeight: 600,
          }}>
            Output
          </div>
          <div
            ref={outputRef}
            style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}
          >
            {!hasRun && (
              <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)' }}>Press Run to see the output</div>
            )}
            {output.map((line, i) => (
              <div key={i} style={{
                fontSize: 'var(--text-xs)', lineHeight: '18px',
                color: line.type === 'error' ? 'var(--color-red)' : line.type === 'info' ? 'var(--color-muted)' : 'var(--color-text)',
                marginBottom: '2px', wordBreak: 'break-all',
              }}>
                {line.type !== 'log' && (
                  <span style={{ marginRight: '4px', display: 'inline-block', verticalAlign: 'middle' }}>
                    <Icon name={line.type === 'error' ? 'close' : 'info'} label={line.type === 'error' ? 'Error' : 'Info'} />
                  </span>
                )}
                {line.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
