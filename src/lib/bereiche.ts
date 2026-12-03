// Bereiche wie im RTGSC: Wer Führungskraft UND Seniorberater ist (oder ganz oben steht), leitet einen eigenen Bereich.
// Alle darunter gehören zu ihm, bis zur nächsten Person, die selbst einen Bereich leitet (die spaltet sich ab).
export type BP = { id: string; name: string; fk_id: string | null; position: string | null; fuehrungskraft: boolean };

export const leitetBereich = (p: BP, ids: Set<string>) =>
  (p.fuehrungskraft && /senior/i.test(p.position ?? "")) || !p.fk_id || !ids.has(p.fk_id);

export function bereiche(partner: BP[]) {
  const ids = new Set(partner.map((p) => p.id));
  const von = new Map(partner.map((p) => [p.id, p]));
  const leiter = new Map<string, string>(); // partner → Bereichsleitung
  for (const p of partner) {
    let x: BP | undefined = p;
    for (let i = 0; x && i < 50; i++) {
      if (leitetBereich(x, ids)) { leiter.set(p.id, x.id); break; }
      x = x.fk_id ? von.get(x.fk_id) : undefined;
    }
  }
  const liste = partner.filter((p) => leitetBereich(p, ids) && [...leiter.values()].includes(p.id))
    .map((p) => ({ id: p.id, name: p.name, mitglieder: partner.filter((x) => leiter.get(x.id) === p.id).map((x) => x.id) }))
    .sort((a, b) => b.mitglieder.length - a.mitglieder.length);
  return { liste, leiter };
}
