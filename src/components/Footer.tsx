export default function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-5xl px-6 py-8 text-center text-sm text-slate-500">
        <p suppressHydrationWarning>
          &copy; {new Date().getFullYear()} MakeItShorter. Shorten links, track
          clicks, keep it simple.
        </p>
      </div>
    </footer>
  );
}
