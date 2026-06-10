import ShortenForm from "@/components/ShortenForm";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-20 text-center sm:py-28">
      <span className="mb-4 inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
        Free up to 1,000 links
      </span>

      <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
        Make every link
        <span className="text-brand-600"> shorter.</span>
      </h1>

      <p className="mt-4 max-w-xl text-lg text-slate-600">
        Paste any long URL and get a clean, shareable short link in seconds.
        Sign in with Google to save, manage, and track all your links.
      </p>

      <div className="mt-10 flex w-full justify-center">
        <ShortenForm />
      </div>

      <div className="mt-20 grid w-full grid-cols-1 gap-6 text-left sm:grid-cols-3">
        <Feature
          title="Fast & simple"
          description="No clutter. Paste a link, get a short one, copy it — done."
        />
        <Feature
          title="Track your links"
          description="Sign in with Google to see click counts for every link you create."
        />
        <Feature
          title="Generous free plan"
          description="Shorten and host up to 1,000 links at no cost."
        />
      </div>
    </div>
  );
}

function Feature({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </div>
  );
}
