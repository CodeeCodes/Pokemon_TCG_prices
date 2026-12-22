import { useEffect } from "react";

export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Pokemon TCG Prices` : "Pokemon TCG Prices";
  }, [title]);
}
