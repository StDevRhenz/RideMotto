export const checkPriceValidation = (price: number): boolean => {
    return price >= 0;
}

export const checkDescriptionValidation = (description: string): boolean => {
    return description.length <= 500; // Description should not exceed 500 characters
}
