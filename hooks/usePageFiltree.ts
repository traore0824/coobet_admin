import { useState } from "react"

/** Numéro de page qui revient à 1 dès qu'un filtre change. */
export function usePageFiltree(filtres: object): [number, (page: number) => void] {
  const cle = JSON.stringify(filtres)
  const [position, setPosition] = useState({ cle, page: 1 })
  return [position.cle === cle ? position.page : 1, (page) => setPosition({ cle, page })]
}
