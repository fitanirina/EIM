export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-eim-border bg-white py-4 text-center text-sm text-eim-muted dark:border-slate-700 dark:bg-slate-900">
      <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 sm:flex-row">
        <div className="flex flex-wrap justify-center gap-4">
          <a href="#mentions" className="hover:text-eim-primary">Mentions légales</a>
          <a href="#contact" className="hover:text-eim-primary">Contact</a>
          <a href="#aide" className="hover:text-eim-primary">Aide</a>
        </div>
        <p>EIM v1.0 — © {year} Energie Intelligente Madagascar</p>
      </div>
    </footer>
  );
}
