/** Premier message d'une erreur de formulaire : {"score_home": ["…"]} */
export function messageChamp(data: unknown): string {
  const premier = data && typeof data === "object" ? Object.values(data).flat()[0] : null
  return typeof premier === "string" ? premier : ""
}
