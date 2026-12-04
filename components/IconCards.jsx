import clsx from "clsx";
import Reveal from "./Reveal";
import Spot from "./illustrations/Spot";

// Cards with a spot illustration on top (item.art) or, without one, the item's icon.
export default function IconCards({ items, tone = "light", columns = 3, className }) {
  const light = tone === "light";
  return (
    <div className={clsx("grid gap-4 sm:grid-cols-2", columns === 3 && "lg:grid-cols-3", columns === 4 && "lg:grid-cols-4", className)}>
      {items.map(({ icon: Icon, art, title, body }, i) => (
        <Reveal
          key={title}
          delay={(i % columns) * 0.07}
          className={clsx(
            "group flex flex-col rounded-3xl transition-all duration-500 hover:-translate-y-1",
            art ? "p-2" : "p-6 sm:p-7",
            light ? "bg-white ring-1 ring-forest/[0.06] hover:shadow-[0_30px_60px_-30px_rgb(0_47_31/0.35)]" : "border border-soft/10 bg-ink/50 hover:border-orange/40",
          )}
        >
          {art ? (
            <div className={clsx("overflow-hidden rounded-[1.25rem] px-6 pt-5 pb-3", light ? "bg-soft" : "bg-cream")}>
              <Spot name={art} className="mx-auto max-w-[15rem] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]" />
            </div>
          ) : (
            <span className={clsx("grid size-12 place-items-center rounded-2xl text-orange transition-transform duration-500 group-hover:-rotate-6", light ? "bg-forest" : "bg-emerald")}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
          )}
          <div className={clsx(art && "px-4 pt-5 pb-5")}>
            <h3 className={clsx("text-lg leading-7 font-semibold tracking-[-0.02em] md:text-xl", art ? "" : "mt-6 sm:mt-8", light ? "text-forest" : "text-soft")}>{title}</h3>
            {body && <p className={clsx("mt-2 text-[15px] leading-relaxed font-medium", light ? "text-muted" : "text-soft/65")}>{body}</p>}
          </div>
        </Reveal>
      ))}
    </div>
  );
}
