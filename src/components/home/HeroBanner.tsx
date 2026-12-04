import heroArt from "@/assets/reference/hero.jpg";

/** Home header: live shelf numbers beside the artwork. The image's baked-in
 * caption (its left 44%) is cropped away; only the pagoda side is shown. */
export function HeroBanner({ novels, active }: { novels: number; active: number }) {
  return (
    <section className="hero">
      <img src={heroArt} alt="" className="hero-art" draggable={false} />
      <div className="hero-copy">
        <h1 className="hero-title">Find something to read</h1>
        <p className="hero-sub">
          Search your shelf, or paste a novel URL to start a download.
        </p>
        <div className="hero-stats">
          <span>
            <strong>{novels}</strong> {novels === 1 ? "novel" : "novels"} on the shelf
          </span>
          {active > 0 && (
            <span className="hero-live">
              <strong>{active}</strong> downloading
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
