export const checkPriceValidation = (price: number): boolean => {
    return price >= 0;
}

export const checkDescriptionValidation = (description: string): boolean => {
    return description.length <= 500; // Description should not exceed 500 characters
}

const DISCOUNT_TYPES = ["none", "percentage", "fixed"];

export const checkDiscountValidation = (discountType?: string, discountValue?: number): boolean => {
    const type = discountType ?? "none";
    const value = discountValue ?? 0;

    if (!DISCOUNT_TYPES.includes(type)) return false;
    if (typeof value !== "number" || Number.isNaN(value) || value < 0) return false;
    if (type === "percentage" && value > 100) return false;

    return true;
}
