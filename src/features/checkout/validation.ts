export type CheckoutFormValues = {
  customerName: string;
  whatsappNumber: string;
  addressLine: string;
  governorate: string;
  additionalNotes: string;
};

export function validateCheckoutForm(values: CheckoutFormValues) {
  const errors: Partial<Record<keyof CheckoutFormValues, string>> = {};

  if (!values.customerName.trim()) {
    errors.customerName = "الاسم بالكامل مطلوب";
  }

  if (!values.whatsappNumber.trim()) {
    errors.whatsappNumber = "رقم الواتساب مطلوب";
  } else if (!/^\+?\d{10,15}$/.test(values.whatsappNumber.replace(/\s+/g, ""))) {
    errors.whatsappNumber = "رقم الواتساب غير صحيح";
  }

  if (!values.addressLine.trim()) {
    errors.addressLine = "العنوان مطلوب";
  }

  if (!values.governorate.trim()) {
    errors.governorate = "يرجى اختيار المحافظة";
  }

  return errors;
}
