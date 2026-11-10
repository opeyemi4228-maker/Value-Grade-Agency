import { LoadingInline } from "@/components/LoadingMark";

// Between portal pages the sidebar stays put; only the content area shows the mark.
export default function Loading() {
  return <LoadingInline label="Fetching your latest figures" />;
}
