"use client";

import { loadSeen } from "@/lib/seen";   // helpers below
import { useEffect, useState } from "react";

export default function SeenWrapper({
  id,
  children,
}: {
  id: number;
  children: React.ReactNode;
}) {
  const [visited, setVisited] = useState(false);

  /* read localStorage once on mount */
  useEffect(() => {
    setVisited(loadSeen().has(id));
  }, [id]);


  return (
    <div
      className="relative border-1 border-black rounded-lg
                 px-4 py-2 transition-shadow duration-150
                 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
    >
      {children}

      {visited && (
        <span className="badge badge-neutral absolute right-2 top-2 text-xs">
          (seen)
        </span>
      )}

    </div>
  );
}
