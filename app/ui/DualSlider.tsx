"use client"

import Box from "@mui/material/Box"
import Slider from "@mui/material/Slider"
import * as React from "react"

const minDistance = 0

type DualSliderProps = {
  label: string
  min: number
  max: number
  range: number[]
  setRange: (newValue: number[]) => void
  step: number
  valueToText?: (value: number) => string
}

const DualSlider: React.FC<DualSliderProps> = ({
  label,
  min,
  max,
  range,
  setRange,
  step,
  // 2dp //
  valueToText = value => value.toFixed(2),
}) => {
  const [inputMin, setInputMin] = React.useState(range[0].toFixed(2))
  const [inputMax, setInputMax] = React.useState(range[1].toFixed(2))

  React.useEffect(() => {
    // 2dp //
    setInputMin(range[0].toFixed(2))
    setInputMax(range[1].toFixed(2))
  }, [range])

  const handleChange = (event: Event, newValue: number | number[], activeThumb: number) => {
    if (!Array.isArray(newValue)) return

    let [newMin, newMax] = newValue

    if (activeThumb === 0) {
      newMin = Math.min(newMin, newMax - minDistance)
    } else {
      newMax = Math.max(newMax, newMin + minDistance)
    }

    // Update range with raw numbers (unrounded)
    setRange([newMin, newMax])
  }

  const handleInputChange = (index: 0 | 1, rawValue: string) => {
    const parsed = parseFloat(rawValue)
    if (isNaN(parsed)) return

    let newMin = range[0]
    let newMax = range[1]

    if (index === 0) {
      newMin = Math.max(min, Math.min(parsed, newMax - minDistance))
    } else {
      newMax = Math.min(max, Math.max(parsed, newMin + minDistance))
    }

    setRange([newMin, newMax])
  }

  return (
    <div className="flex items-center gap-x-4 w-full">
      <div className="flex flex-col w-24 space-y-1">
        <label className="block text-sm font-medium">Min</label>
        <input
          type="text"
          inputMode="decimal"
          pattern="[0-9]*\\.?[0-9]*"
          min={min}
          max={range[1] - minDistance}
          step={step}
          className="input w-full text-sm py-0.5"
          value={inputMin}
          onChange={e => setInputMin(e.target.value)}
          onBlur={() => handleInputChange(0, inputMin)}
          onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          aria-label="Minimum value"
        />
      </div>

      <div className="flex-1 space-y-1">
        <label className="block text-sm font-medium">{label}</label>
        <Slider
          value={range}
          onChange={handleChange}
          valueLabelDisplay="auto"
          // format slider's value label to 2dp
          valueLabelFormat={valueToText}
          getAriaValueText={valueToText}
          min={min}
          max={max}
          step={step}
          disableSwap
        />
      </div>

      <div className="flex flex-col w-24 space-y-1">
        <label className="block text-sm font-medium">Max</label>
        <input
          type="text"
          inputMode="decimal"
          pattern="[0-9]*\\.?[0-9]*"
          min={range[0] + minDistance}
          max={max}
          step={step}
          className="input w-full text-sm py-0.5"
          value={inputMax}
          onChange={e => setInputMax(e.target.value)}
          onBlur={() => handleInputChange(1, inputMax)}
          onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          aria-label="Maximum value"
        />
      </div>
    </div>
  )
}

export default DualSlider
