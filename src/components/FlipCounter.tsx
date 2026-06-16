import React from 'react'

interface FlipCounterProps {
  value: number
  label: string
  suffix?: string
  unit?: string
  decimals?: number
  color?: string
}

const FlipCounter: React.FC<FlipCounterProps> = ({
  value,
  label,
  suffix = '',
  unit = '',
  decimals = 0,
  color = '#00d4ff'
}) => {
  const displayValue = value.toFixed(decimals)
  const parts = displayValue.split('.')
  const integerPart = parts[0]
  const decimalPart = parts[1] || ''

  return (
    <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-gradient-to-b from-cyber-panel/60 to-cyber-dark/60 border border-cyber-border/50 relative overflow-hidden min-w-[140px]">
      <div className="corner-tl" />
      <div className="corner-tr" />
      <div className="corner-bl" />
      <div className="corner-br" />
      <div className="text-xs text-cyan-400/70 mb-2 tracking-wider uppercase">{label}</div>
      <div className="flex items-baseline gap-1">
        <div className="flex items-end">
          {integerPart.split('').map((digit, idx) => (
            <div
              key={idx}
              className="relative w-7 h-10 md:w-9 md:h-12 mx-0.5 flip-animate"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div
                className="absolute inset-0 flex items-center justify-center text-2xl md:text-3xl font-bold font-tech rounded"
                style={{
                  color,
                  background: `linear-gradient(180deg, ${color}15 0%, ${color}05 100%)`,
                  border: `1px solid ${color}30`,
                  textShadow: `0 0 10px ${color}80`
                }}
              >
                {digit}
              </div>
            </div>
          ))}
          {decimalPart && (
            <>
              <div className="text-2xl md:text-3xl font-bold" style={{ color }}>.</div>
              {decimalPart.split('').map((digit, idx) => (
                <div
                  key={`dec-${idx}`}
                  className="relative w-6 h-9 md:w-7 md:h-10 mx-0.5"
                >
                  <div
                    className="absolute inset-0 flex items-center justify-center text-xl md:text-2xl font-bold font-tech rounded"
                    style={{
                      color,
                      background: `linear-gradient(180deg, ${color}15 0%, ${color}05 100%)`,
                      border: `1px solid ${color}30`
                    }}
                  >
                    {digit}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
        {suffix && (
          <span className="text-sm md:text-base font-semibold ml-1" style={{ color }}>
            {suffix}
          </span>
        )}
      </div>
      {unit && (
        <div className="text-xs text-cyan-400/60 mt-1">{unit}</div>
      )}
    </div>
  )
}

export default FlipCounter
