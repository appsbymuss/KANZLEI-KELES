import { ChevronDown } from "lucide-react";
import { AppIcon } from "@/components/ui";

export function Accordion({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  if (!items.length) return null;
  return (
    <div className="border-line max-w-3xl border-t">
      {items.map((item) => (
        <details
          className="accordion-item group border-line border-b py-2"
          key={item.question}
        >
          <summary className="text-navy-900 focus-visible:outline-champagne-700 flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-start font-semibold focus-visible:outline-2 focus-visible:outline-offset-2">
            <span>{item.question}</span>
            <AppIcon
              icon={ChevronDown}
              size={18}
              strokeWidth={1.75}
              className="transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <p className="text-ink-muted max-w-3xl py-2 pe-8 text-base leading-7">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
