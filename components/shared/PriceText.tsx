type PriceTextProps = {
  value: number;
  size?: "sm" | "md" | "lg";
};

export default function PriceText({
  value,
  size = "md",
}: PriceTextProps) {
  const sizeClass =
    size === "sm" ? "text-sm" : size === "lg" ? "text-[28px]" : "text-base";

  return (
    <span className={`font-semibold tracking-tight text-emerald-700 ${sizeClass}`}>
      ₺{value.toFixed(2).replace(".", ",")}
    </span>
  );
}