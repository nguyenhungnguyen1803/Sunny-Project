import { Spinner } from "@/components/ui";

/** Root Suspense boundary: pages read cookies / DB at request time. */
export default function Loading() {
  return <Spinner />;
}
