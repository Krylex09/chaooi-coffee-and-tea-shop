export const MILK_CHOICES = [
  { id: "oatside", name: "Sữa Oatside", surcharge: 0 },
  { id: "fresh", name: "Sữa Tươi", surcharge: 0 },
  { id: "meiji", name: "Sữa Meiji", surcharge: 5000 },
  { id: "bear", name: "Sữa Gấu", surcharge: 5000 }
];

export const SUGAR_OPTIONS = ["0%", "30%", "50%", "70%", "100%"];

export const ICE_OPTIONS = ["Đá riêng", "Không đá", "Ít đá", "50%", "100%"];

export function formatVND(amount) {
  return `${Number(amount || 0).toLocaleString("vi-VN")}đ`;
}

export function toggleToppingItem(list, topping) {
  return list.some((t) => t.id === topping.id)
    ? list.filter((t) => t.id !== topping.id)
    : [...list, topping];
}

export function calculateDrinkUnitPrice({
  product,
  size,
  selectedMatcha,
  selectedMilk,
  selectedToppings
}) {
  const hasSizeL = product?.priceL !== null && product?.priceL !== undefined;
  const rawBasePrice = selectedMatcha
    ? size === "L"
      ? selectedMatcha.priceL ?? selectedMatcha.priceM
      : selectedMatcha.priceM
    : size === "L" && hasSizeL
      ? product?.priceL
      : product?.priceM;

  const basePrice = Number(rawBasePrice) || 0;
  const toppingTotal = (selectedToppings || []).reduce(
    (sum, t) => sum + (Number(t?.price) || 0),
    0
  );
  const milkSurcharge = Number(selectedMilk?.surcharge) || 0;

  return basePrice + toppingTotal + milkSurcharge;
}

// Kiểm tra đơn tối thiểu cho Voucher
export function getVoucherMinOrder(voucher) {
  if (typeof voucher?.minOrderAmount === "number") return voucher.minOrderAmount;
  if (voucher?.code?.startsWith("CHAOOI30K")) return 100000;
  if (voucher?.code?.startsWith("CHAOOI15K")) return 50000;
  return 0;
}