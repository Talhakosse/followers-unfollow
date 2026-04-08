# Instagram Follower Analyzer

Instagram'da seni takip etmeyenleri ve senin takip etmediklerini analiz eden Chrome uzantısı.

## Özellikler

- Seni takip etmeyenleri listeler
- Senin takip etmediklerini listeler
- Tüm takipçi ve takip edilenleri gösterir
- Tıklanabilir açılır/kapanır paneller
- Canlı ilerleme göstergesi

## Kurulum

### 1. İkonları Oluştur
`extension/generate_icons.html` dosyasını Chrome'da aç ve **"Tüm İkonları İndir"** butonuna tıkla.  
İnen 3 dosyayı (`icon16.png`, `icon48.png`, `icon128.png`) `extension/icons/` klasörüne koy.

### 2. Uzantıyı Yükle
1. Chrome'da `chrome://extensions` adrесini aç
2. Sağ üstte **Geliştirici modu**nu aç
3. **"Paketlenmemiş öğe yükle"** butonuna tıkla
4. `extension/` klasörünü seç

### 3. Kullan
1. Chrome'da **Instagram'a giriş yap**
2. Uzantı ikonuna tıkla
3. Kullanıcı adını gir → **Analiz Et** butonuna bas
4. Sonuçlar 4 panelde gösterilir

## Dosya Yapısı

```
extension/
├── manifest.json        # Chrome uzantı manifest
├── popup.html           # Popup arayüzü
├── popup.css            # Stiller
├── popup.js             # Ana mantık
├── generate_icons.html  # İkon oluşturma aracı
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Notlar

- Çalışması için Chrome'da aktif Instagram oturumu gereklidir
- Yalnızca kendi hesabınızı analiz edebilirsiniz
- Instagram API'si zaman zaman rate-limit uygulayabilir

## Kaynak

Script kaynağı: [StackOverflow - CC BY-SA 4.0](https://stackoverflow.com/a/74133719)
