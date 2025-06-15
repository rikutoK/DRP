"use client"

import 'react-date-range/dist/styles.css'; // main style file
import 'react-date-range/dist/theme/default.css'; // theme css file

import { DateRange, Range } from 'react-date-range'
import { useState } from 'react'

type DateInputProps = {
  callbackFunc: (args: (string | undefined)[]) => void
  minDate?: Date
  maxDate?: Date
  initialFrom?: string
  initialTo?: string
}

function DateInput(props: DateInputProps) {
  const { callbackFunc, minDate, maxDate, initialFrom, initialTo } = props
  const [dateState, setDateState] = useState<Range[]>([
      {
        startDate: initialFrom ?  new Date(initialFrom) : new Date(),
        endDate: initialTo ? new Date(initialTo) : undefined,
        key: 'selection'
      }
    ]);

  return (
    <div className="text-center w-full space-y-1 min-h-max">
      <DateRange
        className="border rounded-xl"
        editableDateInputs={true}
        onChange={(item) => {
          setDateState([item.selection])
          callbackFunc([
            item.selection.startDate?.toISOString(),
            item.selection.endDate?.toISOString()
          ])
        }}
        moveRangeOnFirstSelection={false}
        ranges={dateState}
        minDate={minDate}
        maxDate={maxDate}
      />
    </div>
  )
}

export default DateInput
