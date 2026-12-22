import React from "react";

export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col items-center justify-center px-6 py-24"
      dir="rtl"
      aria-busy="true"
      aria-label="جاري تحميل الصفحة"
    >
      <div className="w-full max-w-6xl space-y-8 animate-pulse">
        {/* Top brand bar skeleton */}
        <div className="flex items-center justify-between gap-4">
          <div className="h-9 w-36 rounded-full bg-[#252322] border border-[#BC9368]/20" />
          <div className="hidden md:flex items-center gap-3">
            <div className="h-4 w-16 rounded-full bg-[#252322]" />
            <div className="h-4 w-16 rounded-full bg-[#252322]" />
            <div className="h-4 w-20 rounded-full bg-[#252322]" />
            <div className="h-4 w-16 rounded-full bg-[#252322]" />
          </div>
          <div className="h-9 w-28 rounded-full bg-[#252322] border border-[#BC9368]/30" />
        </div>

        {/* Hero heading skeleton */}
        <div className="max-w-2xl mx-auto text-center space-y-4 pt-6">
          <div className="h-8 w-3/4 mx-auto rounded-2xl bg-[#252322]" />
          <div className="h-4 w-2/3 mx-auto rounded-full bg-[#252322]/80" />
          <div className="flex items-center justify-center gap-3 pt-2">
            <div className="h-10 w-32 rounded-full bg-[#BC9368]/25 border border-[#BC9368]/30" />
            <div className="h-10 w-32 rounded-full bg-[#252322]" />
          </div>
        </div>

        {/* Cards grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#252322] border border-[#5A5759]/25 overflow-hidden"
            >
              <div className="h-64 bg-[#141211]" />
              <div className="p-4 space-y-3">
                <div className="h-5 w-2/3 rounded-lg bg-[#1B1B1B]" />
                <div className="h-3 w-full rounded-full bg-[#1B1B1B]" />
                <div className="h-3 w-4/5 rounded-full bg-[#1B1B1B]" />
                <div className="flex items-center justify-between pt-2">
                  <div className="h-8 w-24 rounded-lg bg-[#1B1B1B]" />
                  <div className="h-8 w-16 rounded-lg bg-[#BC9368]/20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
