import "./PriceBadge.css";

type PriceBadgeProps = {
  price?: number;
  size?: "sm" | "md";
};

export default function PriceBadge({ price, size = "sm" }: PriceBadgeProps) {
  const isFree = !price || price === 0;

  return (
    <span className={`price-badge ${isFree ? "free" : "paid"} ${size}`}>
      {isFree ? "Free" : `$${price.toFixed(2)}`}
    </span>
  );
}