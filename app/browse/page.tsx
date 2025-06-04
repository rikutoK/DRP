import { Suspense } from "react";
import BrowseClient from "./BrowseClient";

export default function BrowsePage() {
  return (
    <Suspense fallback={<div style={{padding: "2rem"}}>Loading …</div>}>
      <BrowseClient />
    </Suspense>
  );
}
