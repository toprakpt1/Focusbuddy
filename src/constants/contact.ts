// Tek iletişim noktası: destek e-postası değişirse sadece burası güncellenir.
// NOT: privacyContent / termsContent gövde metinlerindeki e-posta legal içeriktir,
// çevirili statik metin olduğu için orada bilerek aynen durur.
export const SUPPORT_EMAIL = 'topraktalhakarcilar7@gmail.com';

export function supportMailto(subject: string): string {
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
