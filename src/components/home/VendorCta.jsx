import LinkButton from "@/components/shared/LinkButton";

export default function VendorCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border-2 border-ink bg-primary p-8 text-primary-foreground shadow-hard sm:p-12">
        <span className="sticker absolute right-6 top-6 hidden sm:inline-flex">Premium shops get featured</span>

        <h2 className="max-w-2xl font-display text-3xl sm:text-4xl">Run a pizza shop? Put your menu in front of hungry customers.</h2>
        <p className="mt-4 max-w-xl text-primary-foreground/90">
          List up to 3 items for free. Upgrade to Premium for unlimited items, a Premium badge and a spot on this home page.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/signup" variant="secondary" size="lg">
            Create a vendor account
          </LinkButton>
        </div>
      </div>
    </section>
  );
}