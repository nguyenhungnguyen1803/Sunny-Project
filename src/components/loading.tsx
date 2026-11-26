import { Spinner } from "./ui";

/**
 * Shared route loading state. Each data route re-exports this from its own
 * loading.tsx so client navigations (including search-param changes) show the
 * shell instantly while the server data streams in.
 */
export default function Loading() {
  return <Spinner />;
}
