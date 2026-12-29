import { type RefObject, useEffect } from "react"

let isFirstPage = true

export function useArrival(goal: RefObject<HTMLElement | null>, ...whenever: readonly unknown[]) {
  useEffect(() => {
    if (!isFirstPage) goal.current?.focus({ preventScroll: true })
    isFirstPage = false
  }, [goal, ...whenever])
}
