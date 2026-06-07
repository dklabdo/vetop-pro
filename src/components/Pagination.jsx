import Icon from './Icon'

export default function Pagination({ current = 1, total = 20, onChange }) {
  const safeTotal = Math.max(1, Number(total) || 1)
  const safeCurrent = Math.min(Math.max(1, Number(current) || 1), safeTotal)

  const buildPages = () => {
    if (safeTotal <= 7) return Array.from({ length: safeTotal }, (_, index) => index + 1)
    const pages = new Set([1, safeCurrent - 1, safeCurrent, safeCurrent + 1, safeTotal])
    const sorted = [...pages].filter(page => page >= 1 && page <= safeTotal).sort((a, b) => a - b)
    const output = []
    sorted.forEach((page, index) => {
      if (index > 0 && page - sorted[index - 1] > 1) output.push('...')
      output.push(page)
    })
    return output
  }

  const pages = buildPages()

  return (
    <div className="flex items-center gap-4 mt-4 justify-end flex-wrap">
      <button className="text-sm text-gray-800 flex items-center gap-1 px-2" onClick={() => onChange && onChange(Math.max(1, safeCurrent - 1))}>
        <Icon name="arrow_left" size={14} /> Prev
      </button>
      {pages.map((p, i) => (
        <button
          key={i}
          className={` page-btn ${p === safeCurrent ? 'active' : ''}`}
          onClick={() => typeof p === 'number' && onChange && onChange(p)}
        >
          {p}
        </button>
      ))}
      <button className="text-sm text-gray-800 flex items-center gap-1 px-2" onClick={() => onChange && onChange(Math.min(safeTotal, safeCurrent + 1))}>
        Next <Icon name="arrow_right" size={14} />
      </button>
    </div>
  )
}
