import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

// SQL list filters live in the current URL: deep links, refresh and Back agree.
export default function usePortalFilter(
  key: string,
  initial: string,
): [string, Dispatch<SetStateAction<string>>]
export default function usePortalFilter(
  key: string,
  initial: number,
): [number, Dispatch<SetStateAction<number>>]
export default function usePortalFilter<T extends string | number>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const read = (): T => {
    const raw = new URLSearchParams(
      window.location.hash
        ? (window.location.hash.split("?")[1] ?? "")
        : window.location.search,
    ).get(key)
    if (raw === null) return initial
    if (typeof initial === "number")
      return (
        /^[1-9][0-9]{0,6}$/.test(raw) && Number(raw) <= 1000000
          ? Number(raw)
          : initial
      ) as T
    return raw as T
  }
  const [value, setValue] = useState<T>(read),
    current = useRef(value)
  useEffect(() => {
    const restore = () => {
      current.current = read()
      setValue(current.current)
    }
    window.addEventListener("hashchange", restore)
    window.addEventListener("popstate", restore)
    return () => {
      window.removeEventListener("hashchange", restore)
      window.removeEventListener("popstate", restore)
    }
  }, [key])
  const update: Dispatch<SetStateAction<T>> = (next) => {
    const updated = typeof next === "function" ? next(current.current) : next
    current.current = updated
    setValue(updated)
    const url = new URL(window.location.href),
      hash = url.hash.slice(1) || url.pathname + url.search
    const [path, query = ""] = hash.split("?"),
      params = new URLSearchParams(query)
    if (updated === initial || updated === "") params.delete(key)
    else params.set(key, String(updated))
    url.hash = ""
    url.pathname = path.replace(/^\/admin(?=\/|$)/, "/api/admin")
    url.search = params.toString()
    window.history.replaceState(null, "", url)
  }
  return [value, update]
}
