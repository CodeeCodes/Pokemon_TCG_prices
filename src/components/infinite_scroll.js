import { useEffect, useRef } from "react";

// Calls onReachEnd when the element holding the returned ref nears the screen.
// Pass enabled=false while a page is loading or when there is nothing left.
export default function useInfiniteScroll(onReachEnd, enabled) {
  const endRef = useRef(null);

  useEffect(() => {
    if (!enabled || !endRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onReachEnd();
      },
      { rootMargin: "300px" }
    );
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [onReachEnd, enabled]);

  return endRef;
}
