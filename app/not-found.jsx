import Button from "@/components/Button";
import SiteChrome from "@/components/SiteChrome";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteChrome>
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden bg-forest px-4 pt-24 text-center">
      <div className="grid-lines fade-mask pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative">
                <h1 className="display text-3xl leading-9 font-bold md:text-4xl md:leading-[44px] lg:text-5xl lg:leading-[56px] text-soft">Page not found</h1>
        <p className="mx-auto mt-5 max-w-md text-soft/65">We couldn&apos;t find that page. Return to the homepage or contact our team.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/" variant="primaryOnDark" size="lg" arrow>Back to Home</Button>
          <Button href="/contact" variant="ghostLight" size="lg">Contact the Team</Button>
        </div>
      </div>
    </section>
    </SiteChrome>
  );
}
