/** Certaines routes renvoient un tableau, d'autres une page { results }. */
export function enListe<T>(donnees: T[] | { results: T[] } | undefined): T[] {
  if (!donnees) return []
  return Array.isArray(donnees) ? donnees : donnees.results
}
