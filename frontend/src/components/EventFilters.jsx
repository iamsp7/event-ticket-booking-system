import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

export const initialFilters = {
  name: "",
  venue: "",
  category: "",
  start_date: "",
  end_date: "",
  min_price: "",
  max_price: "",
};

const inputClass = `
  w-full rounded-xl border border-white/10
  bg-[#14141e] px-4 py-3 text-sm text-white
  placeholder:text-zinc-500 outline-none
  focus:border-violet-500 transition
`;

export default function EventFilters({
  filters,
  onChange,
  onSearch,
  onReset,
}) {
  const [expanded, setExpanded] = useState(false);

  const handleChange = (event) => {
    onChange({
      ...filters,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >

      <div className="flex flex-col sm:flex-row gap-3">

        <div className="relative flex-1">

          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            aria-label="Search by event name"
            name="name"
            value={filters.name}
            onChange={handleChange}
            placeholder="Search by event name..."
            className={`${inputClass} pl-12`}
          />

        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#14141e] px-5 py-3 text-sm hover:border-violet-500 transition"
        >
          <SlidersHorizontal size={18} />
          Filters
        </button>

        <button
          type="submit"
          className="rounded-xl bg-violet-600 hover:bg-violet-500 px-6 py-3 text-sm font-semibold transition"
        >
          Search
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-400 hover:text-white"
        >
          <RotateCcw size={16} />
          Reset
        </button>

      </div>

      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-2xl border border-white/10 bg-[#10101b] p-5">

          {[
            {
              name: "venue",
              label: "Venue",
              type: "text",
              placeholder: "Enter venue",
            },
            {
              name: "category",
              label: "Category",
              type: "text",
              placeholder: "Music, Sports, etc.",
            },
            {
              name: "start_date",
              label: "Start date",
              type: "date",
            },
            {
              name: "end_date",
              label: "End date",
              type: "date",
            },
            {
              name: "min_price",
              label: "Minimum price",
              type: "number",
              placeholder: "₹0",
            },
            {
              name: "max_price",
              label: "Maximum price",
              type: "number",
              placeholder: "₹5000",
            },
          ].map((field) => (
            <div key={field.name} className="space-y-2">

              <label
                htmlFor={field.name}
                className="text-sm text-zinc-400"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                placeholder={field.placeholder}
                value={filters[field.name]}
                onChange={handleChange}
                min={field.type === "number" ? 0 : undefined}
                step={field.type === "number" ? "0.01" : undefined}
                className={`${inputClass} scheme-dark`}
              />

            </div>
          ))}

        </div>
      )}

    </form>
  );
}