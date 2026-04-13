type BuildOrderWhatsappLinkArgs = {
  phoneNumber: string;
  orderNumber: string;
  customerName: string;
  total: number;
};

type BuildWhatsappChatLinkArgs = {
  phoneNumber: string;
  message: string;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

export function buildOrderWhatsappLink(args: BuildOrderWhatsappLinkArgs) {
  const phone = args.phoneNumber.replace(/\D/g, "");
  const message = `مرحبا، اريد متابعة الطلب رقم ${args.orderNumber} باسم ${args.customerName} بقيمة ${formatPrice(args.total)} ج.م`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsappChatLink(args: BuildWhatsappChatLinkArgs) {
  const phone = args.phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(args.message.trim())}`;
}
