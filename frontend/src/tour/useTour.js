import { createContext, useContext } from 'react'

// start(key?): replay the current page's tips or a named tour; seen: tour keys completed or skipped.
export const TourContext = createContext({ start: () => {}, available: false, seen: [] })

export const useTour = () => useContext(TourContext)
