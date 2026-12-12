# AZRA | YKS 2027

## Pakette neler var?
- `index.html`: Çalışma günlüğü, soru sayıları ve ana sayfa.
- `denemeler.html`: Ayrı TYT/AYT deneme kayıt ve gelişim sayfası.
- `schema.sql`: Supabase tabloları, erişim kuralları ve canlı senkronizasyon.
- `manifest.webmanifest`, `sw.js`, `icon.svg`: Ana ekrana eklenebilir PWA dosyaları.

## Kurulum
1. Supabase projesinde **SQL Editor** bölümünü açıp `schema.sql` dosyasının tamamını çalıştır.
2. `index.html` ve `denemeler.html` dosyalarında proje URL'si ve publishable key önceden girilmiştir.
3. Dosyaları aynı klasörde tutarak GitHub Pages, Netlify veya Vercel gibi HTTPS destekleyen bir statik barındırma hizmetine yükle.
4. Supabase Dashboard → Authentication → Users bölümünde `azrayimbennn@gmail.com` hesabının mevcut olduğundan emin ol. UID'si uygulama ayarındaki UID ile eşleşmelidir.
5. Bu hesap için Supabase Authentication'ta şifre belirle. Sitede en alttaki Yönetici girişi bölümünden bu e-posta ve şifreyle giriş yap.

## Kullanım
- Ana sayfadaki çalışma ve soru kayıtları herkes tarafından görüntülenebilir.
- Denemeler butonu `denemeler.html` sayfasını açar.
- Deneme ekleme formu yalnızca yönetici girişi yaptıktan sonra görünür.
- Kayıtlar Supabase'de tutulur. Realtime etkinse açık olan diğer cihazlardaki sayfalar otomatik güncellenir.
- Yönetici dışındaki ziyaretçiler yalnızca görüntüleyebilir; kayıt ekleyemez/değiştiremez.

## Güvenlik
- Publishable key tarayıcıda kullanılabilir; bu anahtar gizli değildir. Güvenlik RLS politikalarıyla sağlanır.
- `service_role` / secret key'i HTML dosyalarına kesinlikle ekleme.
- SQL, yazma işlemlerini verilen UID ile sınırlar. Auth hesabının UID'si farklıysa giriş ve kayıt yetkisi çalışmaz.
- Herkese açık görüntüleme açık olduğu için çalışma kayıtlarına özel veya hassas bilgi yazma.

## Önemli
Bu sürüm, mevcut `study_sessions` ve `question_logs` tablolarını kullanır. Kolonların şu şekilde olması beklenir:
- `study_sessions`: `user_id`, `study_date`, `duration_seconds`, `note`, `created_at`
- `question_logs`: `user_id`, `study_date`, `exam_type`, `subject`, `question_count`, `created_at`
- `mock_exams`: `user_id`, `exam_date`, `exam_type`, `exam_name`, `turkce`, `matematik`, `sosyal`, `fizik`, `kimya`, `biyoloji`, `created_at`

SQL, mevcut tabloların daha önce oluşturulduğunu varsayar. Henüz yoklarsa mevcut tablo yapısını önce oluşturmak gerekir.
