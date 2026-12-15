import { useEffect, useState } from "react";
import "../styles/ShimmerCard.css";

function Shimmer() {
  const [shimmerCards, setShimmerCards] = useState(8);

  useEffect(() => {
    const updateShimmerCards = () => {
      if (window.innerWidth <= 414) {
        setShimmerCards(2);
      } else if (window.innerWidth > 414 && window.innerWidth <= 1024) {
        setShimmerCards(4);
      } else {
        setShimmerCards(8);
      }
    };
    window.addEventListener("resize", updateShimmerCards);
    return () => {
      window.removeEventListener("resize", updateShimmerCards);
    };
  }, []);

  return (
    <div className="shimmer-container">
      {Array.from({ length: shimmerCards }, (_, i) => (
        <div className="shimmerCard" key={i}></div>
      ))}
    </div>
  );
}

export default Shimmer;
