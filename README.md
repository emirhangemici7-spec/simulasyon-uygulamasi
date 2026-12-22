# Nişan Lab: kaynak kod

Telefonu ya da tableti tabanca gibi tutarak nişan ve tetik kontrolü çalışılan kuru atış eğitim uygulaması. Gerçek silah kullanılmaz; cihazın jiroskobu el hareketini ölçer. Tek dosya (`index.html`), kütüphane yok.

## Çalıştırma

- Hareket sensörü ve kamera yalnızca **https** adreste çalışır (GitHub Pages, Netlify, Tiiny Host vb.).
- Claude'un sayfa görüntüleyicisi sensör ve kamera erişimine izin vermez; orada simülasyon moduna düşer.
- Sensör bulunamazsa (bilgisayar) simüle edilmiş el titremesiyle çalışır.

### GitHub Pages

1. github.com'da yeni public depo aç (ör. `nisan-lab`), `index.html`'i yükle.
2. Settings > Pages > Branch: `main`, `/ (root)` > Save.
3. Adres: `https://KULLANICIADI.github.io/nisan-lab/`

## Nasıl çalışır

- **Nişan:** `devicemotion` olayındaki `rotationRate` (°/sn) entegre edilerek nişan açısı (`aim.x`, `aim.y`, derece) bulunur. Ekran yönü (`screen.orientation.angle`) ile eksenler döndürülür. Sapmayı önlemek için ayarlanabilir "merkeze dönüş" (sızıntı) uygulanır.
- **Sanal görünüm:** Gez-arpacık ekranda sabit, hedef el hareketinin tersine kayar. Hedef ISSF 25 m tabanca hedefi (10 halkası 50 mm, 1 halkası 500 mm); mesafe 25 / 50 / 100 m (100 m'de hedef 100 cm). Sahne perspektiflidir: şerit çizgileri ufka yakınsar, yan setler ve arka set mesafeyle küçülür, uzakta hafif sis vardır; "Görüş alanı" ayarıyla derinlik ile hedef büyüklüğü arasında denge seçilir.
- **Kamera görünümü:** Arka kamera + nişangâh; şimdilik puanlama yok, yalnızca hareket analizi.
- **Hassasiyet:** Telefon hareketinin nişana yansıyan oranı (0,2-1,0). Varsayılan 0,35. Stabilite puanı hassasiyetten bağımsız hesaplanır, yani düşük hassasiyette puan şişmez.
- **Ses:** Atış sesi Web Audio ile üretilir (çıtlama, gövde, alçak vuruş, yankı). Yankı, arka sete gidip dönme süresine göre (mesafe/343 m/sn) gecikir. Telefon sessiz moddaysa ses duyulmayabilir.
- **Tetik:** Basılı tutunca basınç artar, kırılma anı 0,85-0,98 arası rastgele (sürpriz kırılma). 0,2 sn'den kısa dokunuş "tetik koparma" sayılır. Enter / ses tuşu (Bluetooth selfie kumandası) anında atış.
- **Analiz (`analyze`):** Kırılmadan 0,15 sn önce ile 0,1 sn sonrası arasındaki nişan yer değiştirmesi, 0,6-0,35 sn öncesindeki taban harekete göre değerlendirilir. Eşiği aşarsa yönü 8 sektöre ayrılıp klasik hata tablosundan teşhis verilir (sol el için yatay yön aynalanır).
- **Stabilite:** Son 0,3 sn ortalama açısal hız ve tetik anı sapmasından 0-100 puan.
- **Takip puanı:** Kırılmadan 0,08-0,65 sn sonrasındaki nişan tutuşu ölçülür: ortalama açısal hız ve toplam kayma (hassasiyete bölünerek) 0-100 puana çevrilir. Erken indirme (0,25° üzeri aşağı), yukarı kaçma, yana kayma ve titreme ayrı yorumlanır. Simülasyon modunda yaklaşık beşte bir atışa rastgele erken indirme eklenir, böylece özellik sensörsüz de denenebilir.
- **Atış tahmini:** "Atış tahmini" düğmesi açıkken atıştan sonra puan gizlenir, hedef büyütülerek gösterilir; mermiyi nereye gitti sandığına dokunursun. Sonra tahminle gerçek isabet arasındaki fark cm olarak (ve halka cinsinden değerlendirilerek) gösterilir, ortalama tahmin farkı özet satırında tutulur. Yalnızca sanal modda çalışır. Seçim cihazda hatırlanır.
- **Kayıt:** Oturum özetleri `localStorage` (`nisanlab.v1`) içinde, yalnızca o cihazda. Oturum tablosunda ortalama takip puanı da bulunur.

## Tam ekran uygulama (PWA)

`manifest.webmanifest`, `sw.js` ve `icons/` ile sayfa ana ekrana uygulama olarak eklenebilir; adres çubuğu olmadan tam ekran açılır.

- **iPad / iPhone:** Safari'de Paylaş > Ana Ekrana Ekle.
- **Android:** Chrome'da menü > Uygulamayı yükle (Ayarlar'daki düğme de çıkar).
- **Çevrimdışı:** Service worker ağ öncelikli çalışır: internet varken her açılışta en yeni sürümü alır ve önbelleğe yazar, internet yoksa önbellekten açar. Güncelleme için kullanıcının bir şey yapması gerekmez.
- Dosya listesi: `index.html`, `manifest.webmanifest`, `sw.js`, `icons/` (192, 512, maskable, apple-touch-icon).

## Geliştirme fikirleri

- Kamera modunda kâğıt hedefi OpenCV.js ile tanıyıp puanlama
- Seri ve program modu (10 atışlık seri, süreli seans, ısınma/dinlenme), ilerleme grafiği
- Capacitor ile Android/iOS uygulaması
- Gerçek cihazlarda eksen yönleri, takip ve tahmin eşiklerinin ince ayarı
- Kalibrasyon sihirbazı, rüzgâr ve mermi düşüşü

## Tabancalar, kaldır-indir ve gez-arpacık hareketi

- **Tabanca seçimi:** Canik TP9 SF Elite, Canik METE SFT, Sarsılmaz SAR9, Sarsılmaz Kılınç 2000. Her model için nişan hattı uzunluğu, tetik süresi, geri tepme ve gez/arpacık ölçüsü ayrıdır. Değerler temsilidir, üretici verisi değildir. Kılınç 2000'de her kaldırışın ilk atışı ağır çift hareketli tetikle başlar.
- **Kaldır-indir:** Tabanca aşağıda başlar, tetik düğmesine dokununca kalkar, atıştan sonra tutuş süresince nişan korunur ve tabanca iner. Ayarlardan kapatılabilir.
- **Gez ve arpacık bağımsız:** Hedef sabit, tabanca hareket eder. Gyro (dönme) arpacığı gezden daha çok oynatır; ivmeölçer (öteleme) göze yakın gezi daha çok. Aradaki fark "hiza sapması" olarak ölçülür, vuruşu kaydırır ve sonuçta "Gez-arpacık hizası" yorumu çıkar. "Görsel büyütme" sadece çizimi büyütür.
- **Arkadan görünüş:** Nişan alırken tabanca arkadan görünür. Her modelin gezi, arpacığı ve arka kapağı kendi biçiminde çizilir: TP9 SF Elite (siyah U gez, fiber optik arpacık, kapalı striker kapağı), METE SFT (3 beyaz nokta, arka uç kapağı), SAR9 (gez altında polimer arka kapak), Kılınç 2000 (açıkta horoz, kare gez). "Tabanca detayı" bölümünde etiketli arkadan görünüş var. Çizimler özelliklerin temsilidir, ölçekli teknik resim değildir.

## 3B tabanca modeli

- **Canik Rival-S (3B model):** FBX dosyasından dönüştürüldü. Kızak, kabza, kompansatör, optik ve dokular dahildir. Gez ile arpacık arasında nişan hattını kapatan siyah optik plakası modelden çıkarıldı. Optik varsayılan olarak kapalıdır; Ayarlar'dan açılabilir.
- Nişan görüntüsünde model arkadan, göz hattından çizilir. Gez ve arpacık, kamera konumunun hiza sapmasına göre kaymasıyla birbirinden bağımsız hareket eder.
- "Tabanca detayı" bölümünde model parmakla döndürülür; Arkadan, Yandan, Önden, Üstten düğmeleri vardır.
- Dosyalar `models/` klasöründedir (`.json` + `.bin` + `tex/`). Görüntüleyici `gun3d.js` içindedir.
- Model sahibinin lisansı ve atıf koşulları kaynak sayfasına bağlıdır; paylaşmadan önce kontrol et.

## Atış alanı: ortam sesi ve komutlar

- **Atış sesi:** Çatlak, patlama gövdesi, alçak gürültü, boom ve kızak çarpması katmanlarından üretilir; yankı mesafeye göre gelir.
- **Yan hatlardaki atıcılar:** Sağ ve soldan, stereo konumlu seri atışlar duyulur. Uzaktan atışlar, kovan düşme sesi, kuş, çelik hedef çınlaması ve hafif rüzgâr da vardır. Ses dosyası yoktur, hepsi cihazda üretilir.
- **Seri atış komutları:** "Atış hattına!" → "Şarjör tak!" → "Kapak takımını çek, bırak!" → "Hedeflere dikkat!" → "Atış serbest!" → "Ateşi kes!" → "Şarjörü çıkar!" → "Kapak takımını çek, kontrol et!" → "Kapak takımını bırak, emniyete al!" → "Hat boş!". Şarjör ve kapak takımı için ses efekti de çalar. "Atış serbest!" gelmeden tetik çekilemez.
- **Komut sesi:** Cihazın Türkçe ses motoru kısa, sert ve kalın perdeyle okur. Ses motorunun erkek sesi yoksa ya da ses motoru yoksa komut yalnız yazı görünür.
- Ana ekrandaki **Atış alanı: Açık/Kapalı** düğmesi hepsini kapatır, ayarın kalıcıdır. Ayarlar altında ortam sesi, sesli komut, komut sesi ve seviye ayrıca seçilebilir.

## Nefes döngüsü ve 10 saniye kuralı
- Tabanca kalkınca 5 sn'lik döngü başlar: nefes al (1,5 sn) → nefes ver (2,1 sn) → doğal duraklama (1,4 sn). Her evrede ses çalar.
- Tetik, nefes verildikten sonra doğal duraklamada ezilmelidir; nefes alırken ya da bitmeden kırılan atış geri bildirimde uyarılır.
- Tabanca kalktıktan 10 sn içinde atış yapılmazsa tabanca otomatik indirilir.
- Ayarlardaki "Nefes sesi ve döngüsü" ile kapatılabilir.

## Rival-S nişan görüntüsü
Kamera tam arkadan, gez-arpacık hattının ekseninde durur; gövde arpacık etrafında döner, bu yüzden hizasızlık bakış açısı değişmeden görülür.
