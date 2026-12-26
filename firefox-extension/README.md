# SA

Chrome'da HTTP isteklerine header eklemek için eklenti.

## Kurulum

Önce **Code > Download ZIP** ile indirip çıkarın (veya `git clone`).

### Chrome, Edge, Brave
1. `chrome://extensions` (Edge: `edge://extensions`) adresini açın.
2. **Geliştirici modu**'nu açın.
3. **Paketlenmemiş öğe yükle** ile `manifest.json` içeren klasörü seçin.

### Firefox (140 ve üzeri, bilgisayar)
- Deneme: `about:debugging#/runtime/this-firefox` > **Geçici eklenti yükle** > `manifest.json`. Firefox kapanınca silinir.
- Kalıcı: `sa-header-firefox.zip` dosyasını addons.mozilla.org geliştirici sayfasında imzalatın ("On your own") ve verilen `.xpi` dosyasını Firefox'a kurun.
- Açılışta izin düğmesi görünürse tıklayın.

### Safari, iOS
Bu paket Safari için hazırlanmadı ve denenmedi. iPhone'daki Chrome eklenti desteklemez.

## Kullanım

- **Gruplar:** Üstteki sekmelerdir. "+ Grup" ile eklenir, ‹ › ile kaydırılır.
- **Header:** "+ Header ekle" ile ekleyin, soldaki listeden seçip sağda düzenleyin. Yeni header kapalı gelir; yanındaki kutuyu işaretleyince aktif olur. Sıralama için ↑ ↓ kullanın.
- **Grup ayarları:** Grup adı, URL filtresi, grubu açma/kapama, sıralama ve silme.
- **URL filtresi:** Gruba özeldir, örneğin `||api.ornek.com`. Boşsa header'lar tüm sitelere uygulanır.

### Durum etiketleri
- **Aktif:** Header gönderiliyor.
- **Kapalı:** Header, grup veya eklenti kapalı.
- **Eksik:** Header açık ama adı veya değeri boş.

## Güncelleme

Yeni dosyaları aynı klasörün üzerine koyun (veya `git pull`), sonra `chrome://extensions` sayfasında yenile (↻) simgesine basın. Eklentiyi kaldırmayın, yoksa header listeniz silinir.

## Güvenlik

- Token veya şifre gönderiyorsanız URL filtresini mutlaka doldurun.
- Girilen değerler tarayıcınızda şifrelenmeden saklanır.
- Gerçek token veya şifreleri bu depoya eklemeyin.
