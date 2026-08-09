"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";

interface CounterProps {
  from?: number;
  to: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

function CounterNumber({
  from = 0,
  to,
  duration = 2.2,
  suffix = "",
  prefix = "",
  decimals = 0,
}: CounterProps) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(nodeRef, { once: true, margin: "-40px" });
  const [displayValue, setDisplayValue] = useState(from);

  useEffect(() => {
    if (!isInView) return;

    const controls = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(value) {
        setDisplayValue(value);
      },
    });

    return () => controls.stop();
  }, [isInView, from, to, duration]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.floor(displayValue).toLocaleString();

  return (
    <span ref={nodeRef}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export default function StatsCounterStrip() {
  const stats = [
    {
      id: "sales",
      number: 10000,
      suffix: "+",
      label: "SIM Cards Sold",
    },
    {
      id: "satisfied",
      number: 99.8,
      decimals: 1,
      suffix: "%",
      label: "Satisfied Clients",
    },
    {
      id: "rating",
      number: 4.9,
      decimals: 1,
      suffix: "★",
      label: "Customer Rating",
    },
    {
      id: "otp",
      number: 100,
      suffix: "%",
      label: "Guaranteed OTPs",
    },
  ];

  return (
    <section className="w-full bg-[#F8FAFC] py-5 border-y border-slate-200/80 font-sans relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-0 md:divide-x md:divide-slate-200/80">
          {stats.map((stat) => {
            return (
              <div
                key={stat.id}
                className="flex flex-col items-center justify-center text-center px-4 py-1 space-y-0.5"
              >
                <h3 className="text-2xl sm:text-3xl font-black text-[#E60000] tracking-tight leading-none">
                  <CounterNumber
                    from={0}
                    to={stat.number}
                    decimals={stat.decimals || 0}
                    suffix={stat.suffix}
                  />
                </h3>
                <p className="text-[11px] sm:text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
