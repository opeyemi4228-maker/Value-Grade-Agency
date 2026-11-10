import { LoadingScreen } from "@/components/LoadingMark";

// Shown while a route's server work streams in (e.g. signing in and opening the dashboard).
export default function Loading() {
  return <LoadingScreen label="Loading Value Grade Agency" />;
}
