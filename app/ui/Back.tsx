"use client";

import { useRouter } from "next/navigation";

interface BackButtonProps {
  text?: string;
}

export default function BackButton({ text = "← Back" }: BackButtonProps) {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      style={{
        color: "blue",
        textDecoration: "underline",
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        fontSize: "inherit",
        fontFamily: "inherit",
      }}
    >
      {text}
    </button>
  );
}