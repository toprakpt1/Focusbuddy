// Uygulama-içi Gizlilik Politikası içeriği.
// Legal body yalnızca tr/en — diğer dillerde UI chrome çevirisi + İngilizce body (terms.tsx ile aynı desen).
export const privacyContent = {
    tr: {
        title: 'Gizlilik Politikası',
        lastUpdated: 'Son güncelleme: 17 Aralık 2026',
        sections: [
            {
                heading: '1. Toplamadığımız Veriler',
                body: 'FocusBuddy hiçbir veri toplamaz ve hiçbir sunucuya göndermez: ad, e-posta, telefon, konum, kişi listesi, fotoğraf, mikrofon veya hassas veri istemez. Hesap oluşturmanız gerekmez. Uygulamada reklam, analitik veya çökme raporlama aracı yoktur.',
            },
            {
                heading: '2. Cihazınızda Saklanan Veriler ve İzinler',
                body: 'Odak geçmişi, toplam odak süresi, seviye/XP, para, seri, dost isimleri ve tema/dil tercihi yalnızca cihazınızda AsyncStorage’de saklanır; sunucuda kopya tutulmaz. İzinler: VIBRATE (titreşimli geri bildirim). Konum, rehber, kamera, depolama veya bildirim izni istenmez. Verilerinizi “Ayarlar > Uygulama > FocusBuddy > Depolamayı temizle” ile veya uygulamayı silerek kalıcı olarak silebilirsiniz.',
            },
            {
                heading: '3. Üçüncü Taraf Hizmetler',
                body: 'Uygulama hiçbir üçüncü taraf reklam, analitik, ödeme veya çökme raporlama hizmeti kullanmaz. Paylaşım özelliği yalnızca cihazın kendi paylaşım menüsünü açar. Uygulama çevrimdışı çalışır. Tek istisna: Quokka dostunu GitHub yıldızıyla açmak istersen, girdiğin GitHub kullanıcı adını GitHub’ın herkese açık API’sine (api.github.com) sorgularız. Bu sorgu yalnızca sen butona bastığında yapılır ve başka hiçbir veri gönderilmez.',
            },
            {
                heading: '4. Verilerinizin Kontrolü',
                body: 'Tüm verileriniz cihazınızda kalır. Uygulamayı silmek veya depolamayı temizlemek tüm verileri kalıcı olarak siler. Kopyalanacak veya paylaşılacak bir sunucu verisi yoktur.',
            },
            {
                heading: '5. Haklarınız ve İletişim',
                body: 'KVKK ve GDPR kapsamındaki sorularınız için bize yazabilirsiniz. Bu metin özellik değişikliklerinde güncellenebilir; güncel sürüm her zaman Uygulama > Ayarlar > Gizlilik Politikası içinde yayımlanır. İletişim: topraktalhakarcilar7@gmail.com',
            },
        ],
    },
    en: {
        title: 'Privacy Policy',
        lastUpdated: 'Last updated: December 17, 2026',
        sections: [
            {
                heading: '1. Data We Do Not Collect',
                body: 'FocusBuddy collects no data and sends nothing to any server: no name, email, phone, location, contacts, photos, microphone or sensitive data. No account is required. The app has no ads, no analytics and no crash reporting tools.',
            },
            {
                heading: '2. On-Device Data & Permissions',
                body: 'Focus history, total focus time, level/XP, coins, streak, buddy names and theme/language preferences stay in AsyncStorage on your device — no server copy is kept. Permissions: VIBRATE (haptic feedback). No location, contacts, camera, storage or notification permission is requested. Delete everything anytime via Settings > Apps > FocusBuddy > Clear Storage or by uninstalling.',
            },
            {
                heading: '3. Third-Party Services',
                body: 'The app uses no third-party advertising, analytics, payment or crash reporting services. The share feature opens only the device’s own share menu. The app works offline. One exception: if you choose to unlock Quokka with a GitHub star, the app sends the GitHub username you enter to GitHub’s public API (api.github.com) to check the star list. This request happens only when you tap the check button, and no other data is sent.',
            },
            {
                heading: '4. Your Control Over Data',
                body: 'All your data stays on your device. Uninstalling the app or clearing storage deletes all data permanently. There is no server copy to share or transfer.',
            },
            {
                heading: '5. Your Rights & Contact',
                body: 'For GDPR/KVKK questions, write to us. This document may be updated for feature changes; the current version is always at App > Settings > Privacy Policy. Contact: topraktalhakarcilar7@gmail.com',
            },
        ],
    },
};
