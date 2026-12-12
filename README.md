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
- **Kayıt:** Oturum özetleri `localStorage` (`nisanlab.v1`) içinde, yalnızca o cihazda.

## Geliştirme fikirleri

- Kamera modunda kâğıt hedefi OpenCV.js ile tanıyıp puanlama
- Günlük antrenman programı, süreli egzersizler, atış tahmini (shot call)
- Capacitor ile Android/iOS uygulaması
- Gerçek cihazlarda eksen yönleri ve eşiklerin ince ayarı
