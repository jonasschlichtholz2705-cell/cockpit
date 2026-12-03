// Ruhiger Platzhalter beim Laden (statt leerem Bildschirm mit „Lade …“): angedeutete Karten im gleichen Stil.
export function Skelett({ art = "karten" }: { art?: "karten" | "tabelle" }) {
  const block = "animate-pulse rounded-2xl border border-line bg-card";
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Lädt">
      <div className={`${block} h-28`} />
      {art === "tabelle" ? (
        <div className={`${block} flex flex-col gap-3 p-4`}>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-6 rounded-lg bg-surface2" style={{ opacity: 1 - i * 0.12 }} />)}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`${block} flex flex-col gap-3 p-4`}>
              <div className="h-4 w-1/3 rounded bg-surface2" />
              <div className="h-8 w-1/2 rounded bg-surface2" />
              <div className="h-2 rounded-full bg-surface2" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
