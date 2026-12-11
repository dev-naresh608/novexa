import React from "react";
import { ArrowLeftIcon } from "lucide-react";
import { SectionCard } from "@/components/common";

// Built on the same SectionCard and grid as OrderDetailPage, and every bar
// sits inside a box of the real text's line height, so nothing moves or
// resizes when the order arrives. Change this together with the real cards.

/**
 * One line of text. `text` = the text classes of the real line, so 1lh gives
 * exactly its height; `bar` = size of the grey bar.
 */
const Line = ({ text = "", bar }) => (
  <div className={`flex items-center h-[1lh] ${text}`}>
    <div className={`bg-gray-200/80 rounded skeleton-shimmer max-w-full ${bar}`} />
  </div>
);

/** Stand-in for a SectionLabel (11px uppercase text with mb-1). */
const Label = ({ bar = "w-24" }) => (
  <Line text="text-[11px] mb-1" bar={`h-2.5 ${bar}`} />
);

export const OrderDetailSkeleton = () => (
  <div aria-hidden="true" className="select-none pointer-events-none">
    {/* Back button */}
    <div className="pb-2">
      <div className="flex items-center gap-1">
        <ArrowLeftIcon size={18} strokeWidth={2.5} className="text-gray-300" />
        <Line text="text-sm" bar="h-3.5 w-28" />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 [&>div>*]:h-full">
      {/* Order header */}
      <div className="md:col-span-12">
        <SectionCard>
          <div className="flex justify-between">
            <div>
              <Line bar="h-4 w-36" />
              <Line text="text-xs" bar="h-3 w-24" />
            </div>
            <div className="h-7 w-28 rounded-2xl bg-gray-200/80 skeleton-shimmer" />
          </div>
        </SectionCard>
      </div>

      {/* Customer: 4 rows, title left and value right */}
      <div className="md:col-span-6 lg:col-span-4">
        <SectionCard>
          <Label bar="w-20" />
          <div className="[&>*:not(:last-child)]:border-b">
            {["w-28", "w-24", "w-32", "w-14"].map((bar, i) => (
              <div key={i} className="flex justify-between items-center text-xs space-y-2 pb-2">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded bg-gray-200/80 skeleton-shimmer" />
                  <Line text="text-xs" bar="h-3 w-12" />
                </div>
                {/* Last row is the payment pill, which is taller than plain text */}
                <Line
                  text={i === 3 ? "text-sm" : "text-xs"}
                  bar={`${i === 3 ? "h-5 rounded-xl" : "h-3"} ${bar}`}
                />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Addresses */}
      <div className="md:col-span-6 lg:col-span-4">
        <SectionCard>
          <div className="flex items-center justify-between">
            <Label bar="w-16" />
            <Label bar="w-40" />
          </div>
          <div>
            {["w-64", "w-52"].map((bar, i) => (
              <div key={i} className="flex gap-2 py-2 text-sm">
                <div className="py-1">
                  <div className="h-3.5 w-3.5 rounded bg-gray-200/80 skeleton-shimmer" />
                </div>
                <div className="space-y-1 min-w-0">
                  <Line text="text-sm" bar="h-3.5 w-28" />
                  <Line text="text-xs" bar={`h-3 ${bar}`} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Price breakdown */}
      <div className="md:col-span-12 lg:col-span-4">
        <SectionCard>
          <Label bar="w-32" />
          <div className="*:flex *:justify-between *:items-center pb-3 pt-2 space-y-1.5 border-b text-sm">
            {["w-14", "w-10", "w-12"].map((bar, i) => (
              // The real tax row is a touch taller: it has a small "(2%)" inside
              <div key={i} className={i === 2 ? "h-[1.375rem]" : ""}>
                <Line text="text-sm" bar="h-3.5 w-16" />
                <Line text="text-sm" bar={`h-3.5 ${bar}`} />
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center pt-2">
            <Line bar="h-4 w-12" />
            <Line bar="h-4 w-20" />
          </div>
        </SectionCard>
      </div>

      {/* Items */}
      <div className="md:col-span-12 lg:col-span-8">
        <SectionCard className="p-5">
          <div className="flex items-center text-sm gap-2 pb-2">
            <Label bar="w-12" />
            <Label bar="w-16 rounded-2xl" />
          </div>
          <div className="border bg-gray-100/40 rounded-2xl p-2 flex items-center gap-2">
            <div className="h-14 w-14 shrink-0 rounded-2xl border bg-gray-200/80 skeleton-shimmer" />
            <div className="text-xs min-w-0">
              <Line text="text-xs" bar="h-3.5 w-40" />
              <Line text="text-xs" bar="h-3 w-20" />
              <Line text="text-xs" bar="h-3 w-28" />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Order ids */}
      <div className="md:col-span-12 lg:col-span-4">
        <SectionCard>
          <Label bar="w-24" />
          <div className="text-sm space-y-2">
            {["w-20", "w-24", "w-16"].map((bar, i) => (
              <div key={i}>
                <Line text="text-sm" bar={`h-3.5 ${bar}`} />
                <Line text="text-xs" bar="h-3 w-44" />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  </div>
);

export default OrderDetailSkeleton;
