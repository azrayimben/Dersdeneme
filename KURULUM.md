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


## Soru Günlüğü kurulumu
1. Supabase Dashboard → SQL Editor → New query bölümünde `question_diary_setup.sql` dosyasının tamamını çalıştır. (İstersen aynı kod `schema.sql` dosyasının sonuna da eklendi.)
2. ZIP içindeki tüm HTML dosyalarını sitenin ana dizinine yükle.
3. Ana sayfada Soru günlüğüm bağlantısı görünür. Matematik, Fizik, Kimya ve Biyoloji ayrı sayfalara açılır.
4. Yönetici girişi yaptıktan sonra ders sayfasında soru fotoğrafı, isteğe bağlı çözüm fotoğrafı ve açıklama ekleyebilirsin. Kayıt tarihi fotoğrafların üstünde görünür.
5. Ziyaretçiler kayıtları görebilir; ekleme ve silme yalnızca belirtilen yönetici UID'sine açıktır. Fotoğraflar `question-diary` Storage bucket'ında tutulur.

Not: Supabase projesinin Auth ayarlarında bu e-posta ile giriş yapabilen kullanıcı UID'si `c7ebb44c-85e2-44d3-9067-2ce73f5ff7b9` olmalıdır.


## Tema ve yönetici girişi güncellemesi
- Soru günlüğü ve ders arşivleri ana sitenin gece laciverti / antik altın temasına uyarlandı.
- Yönetici giriş formu sayfanın en altındaki küçük “Yönetici girişi” bağlantısına tıklanınca açılır.
- Giriş formu varsayılan olarak kapalıdır; soru ekleme alanları yalnızca doğru yönetici hesabıyla giriş yapıldığında görünür.
- Güncellenen önbellek sürümü nedeniyle eski sayfa stilleri yenilenir. Gerekirse siteyi kapatıp yeniden açın veya sert yenileme yapın.


## Çevrimdışı PWA güncellemesi
- `offline.js` Supabase isteklerinde başarılı SELECT sonuçlarını IndexedDB'ye kaydeder; bağlantı kesilince son önbellekli sonuçları gösterir.
- Çevrimdışıyken INSERT/DELETE işlemleri ve Storage fotoğraf yüklemeleri IndexedDB gönderim kuyruğuna alınır. Bağlantı gelince ve yönetici oturumu geçerliyken otomatik denenir.
- `sw.js` ana sayfa, alt sayfalar ve yerel dosyaları önbelleğe alır. Supabase/CDN/Google Fonts kaynakları ilk çevrimiçi ziyaret sırasında tarayıcı önbelleğine alınır.
- Kurulum/indirme butonları ana sayfadadır. **Uygulamayı indir** proje ZIP dosyasını indirir; **Kısayol oluştur** ise tarayıcının yerel PWA kurulum penceresini açar. Tarayıcılar güvenlik nedeniyle web sayfasının kendiliğinden sessizce uygulama kurmasına izin vermez.
- PWA ve Service Worker yalnızca HTTPS üzerinde (veya localhost'ta) çalışır. ZIP'i açıp tüm dosyaları aynı klasör yapısıyla GitHub Pages, Netlify ya da Vercel'e yükleyin.
- Çevrimdışı kayıtların Supabase'e gönderilebilmesi için daha önce yönetici hesabıyla çevrimiçiyken giriş yapılmış olmalı; oturum süresi dolmuşsa yeniden giriş gerekir.
- Önemli: Çevrimdışı önbellek cihaz/tarayıcı bazındadır. Tarayıcı verileri silinirse henüz eşitlenmemiş kuyruk da silinebilir. İlk kez açılan bir cihazın önceden indirilmemiş sayfaları ve harici kütüphaneleri internet olmadan indirmesi mümkün değildir.


## Android ana ekrana uygulama olarak yükleme

Bu proje APK değildir; HTTPS üzerinden sunulan bir PWA'dır. Android Chrome'da siteyi açıp
**Uygulamayı yükle** düğmesine dokun. Chrome uygun görürse kendi sistem yükleme penceresini
açar. Kullanıcının onayı olmadan web sayfasının ana ekrana sessizce simge bırakmasına izin
verilmez. Düğme yükleme olanağı henüz sunulmadıysa Chrome menüsünden **Uygulamayı yükle**
veya **Ana ekrana ekle** seçeneğini gösterir.

GitHub Pages kullanıyorsan bu klasörün içindeki dosyaların tamamını, klasör yapısını
koruyarak repository'nin yayınlanan kök dizinine yükle. HTTPS zorunludur. Değişikliklerden
sonra Chrome'da siteyi yenile; eski service worker önbelleği görünüyorsa site verilerini
temizleyip tekrar aç.
