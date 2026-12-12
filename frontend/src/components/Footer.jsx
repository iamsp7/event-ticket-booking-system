import { Ticket } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#09090f]">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">

        <div className="flex items-center gap-2">

          <Ticket size={19} className="text-violet-400" />

          <span className="font-semibold">
            eventify.
          </span>

          <span className="text-sm text-zinc-500">
            © {new Date().getFullYear()}
          </span>

        </div>

        <p className="text-sm text-zinc-500">
          Discover. Book. Experience.
        </p>

      </div>

    </footer>
  );
}