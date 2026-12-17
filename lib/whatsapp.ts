export function formatWhatsAppPhone(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "92" + cleaned.slice(1);
  } else if (!cleaned.startsWith("92")) {
    cleaned = "92" + cleaned;
  }
  return cleaned;
}

export function getWhatsAppConfirmationMessage(customerName?: string): string {
  const namePart = customerName?.trim() ? `${customerName.trim()} ` : "";
  return `السلام علیکم ${namePart}بھائی! 😊📱

آپ نے UK SIM کی تفصیلات اور تمام معلومات دیکھنے کے بعد اپنا آرڈر بک کروایا تھا۔ پارسل ڈسپیچ کرنے سے پہلے براہِ کرم ایک مرتبہ تمام تفصیلات دوبارہ چیک کرکے اپنے آرڈر کی تصدیق ضرور کر دیں۔

⚠️ اہم گزارش:
براہِ کرم آرڈر کنفرم کرنے سے پہلے مکمل اطمینان کر لیں تاکہ بعد میں کسی قسم کی غلط فہمی یا شکایت پیش نہ آئے۔

پارسل واپس آنے کی صورت میں ہمیں تقریباً 350 روپے کا اضافی نقصان برداشت کرنا پڑتا ہے، اس لیے آپ سے گزارش ہے کہ آرڈر کنفرم کرنے کے بعد اسے وصول کرنے کی ذمہ داری بھی پوری کریں۔

براہِ کرم نیچے سے ایک آپشن منتخب کرکے جواب دیں:

✅ YES — میرا آرڈر کنفرم ہے، پارسل بھیج دیں۔

❌ NO — میرا آرڈر منسوخ کر دیں۔

آپ کے تعاون اور اعتماد کا شکریہ! 🙏❤️

uk-sims.pk — Digital Service`;
}

export function getWhatsAppConfirmationUrl(order: { phone: string; customerName?: string }): string {
  const cleanPhone = formatWhatsAppPhone(order.phone);
  const message = getWhatsAppConfirmationMessage(order.customerName);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

