# Abonelik Yönetim Sistemi (BGP 201 Mobil Programlama)

Kullanıcıların aylık ve yıllık aboneliklerini tek bir merkezden takip etmesini, toplam harcamalarını farklı para birimlerinde analiz etmesini ve ödeme günleri yaklaşmadan yerel bildirimlerle hatırlatma almasını sağlayan **React Native (Expo) + TypeScript** tabanlı mobil uygulama.

---

## Projenin Amacı ve Temel Özellikler

- **Kimlik Doğrulama ve Oturum Yönetimi:** Firebase Authentication REST API + yerel oturum kalıcılığı (`AsyncStorage`) ile kayıt olma, giriş yapma, demo modu, şifre sıfırlama bağlantısı gönderme ve çıkış yapma.
- **Abonelik Takibi (CRUD):** Abonelik ekleme, düzenleme, silme, aktif/pasif durumuna alma, kategori ve periyot bazlı filtreleme.
- **Canlı Döviz Kurları & Akıllı Önbellekleme:** `open.er-api.com` REST API üzerinden güncel `TRY`, `USD` ve `EUR` kurlarını çeker; 6 saatlik `AsyncStorage` önbelleklemesi, 8 saniyelik zaman aşımı koruması ve çevrimdışı fallback desteği sunar.
- **Yerel Ödeme Hatırlatıcıları:** `expo-notifications` ile ödeme gününden `1`, `3` veya `7` gün önce yerel bildirim planlar; çıkış yapıldığında veya veriler sıfırlandığında zamanlanmış bildirimleri temizler.
- **Veri Dışa Aktarma ve Paylaşma:** Abonelik listesini okunabilir özet metin, `CSV` veya `JSON` formatında cihazın paylaşım menüsü (`Share` API) üzerinden dışa aktarır.
- **Karanlık & Aydınlık Tema:** `src/constants/theme.ts` ve `ThemeContext` üzerinden anlık tema değişimi.
- **Global Hata Yakalayıcı & Dayanıklılık:** En dış katmanda `ErrorBoundary` ile çalışma zamanı hatalarına karşı yeniden başlatılabilir kurtarma ekranı ve servis katmanında kullanıcı dostu Türkçe hata yönetimi.

---

## Kullanılan Teknolojiler

| Teknoloji / Paket | Kullanım Amacı |
| :--- | :--- |
| **React Native & Expo (SDK 58)** | Çapraz platform (Android / iOS / Web) mobil uygulama geliştirme |
| **TypeScript** | Strict tip güvenliği (`any` kullanımı olmadan) |
| **React Navigation 7** | Native Stack + Bottom Tab tabanlı 7 ekranlı navigasyon mimarisi |
| **AsyncStorage** | Kullanıcı bazlı abonelik verisi, tema, döviz önbelleği ve ayar kalıcılığı |
| **Expo Notifications** | Ödeme günü yaklaşan abonelikler için yerel zamanlı bildirimler |
| **Firebase Auth REST API** | E-posta/şifre kimlik doğrulama ve şifre sıfırlama |
| **ExchangeRate REST API** | Güncel `TRY / USD / EUR` döviz kuru dönüşümü |

---

## Ekran Yapısı (7 Ekranlı Stack + Tab Mimarisi)

### Kimlik Doğrulama Akışı (`Auth Stack`)
1. **`LoginScreen` (`src/screens/LoginScreen.tsx`):** E-posta/şifre girişi, demo girişi ve "Şifremi Unuttum?" akışı.
2. **`RegisterScreen` (`src/screens/RegisterScreen.tsx`):** Ad-soyad, e-posta ve şifre doğrulamalı yeni hesap oluşturma.

### Ana Uygulama Akışı (`Main Bottom Tabs` + `Stack Detay`)
3. **`HomeScreen` (`src/screens/HomeScreen.tsx`):** Özet harcama paneli ve yaklaşan ödemeler.
4. **`SubscriptionsScreen` (`src/screens/SubscriptionsScreen.tsx`):** Tüm aboneliklerin listelenmesi, arama ve kategori filtreleme.
5. **`AddSubscriptionScreen` (`src/screens/AddSubscriptionScreen.tsx`):** Yeni abonelik ekleme ve mevcut aboneliği düzenleme formu.
6. **`ProfileScreen` (`src/screens/ProfileScreen.tsx`):** Kullanıcı özeti, karanlık tema anahtarı, rapor para birimi seçimi, kur güncelleme, ödeme hatırlatıcısı ayarları, veri dışa aktarma, şifre sıfırlama, veri sıfırlama ve çıkış işlemleri.
7. **`SubscriptionDetailScreen` (`src/screens/SubscriptionDetailScreen.tsx`):** Seçilen aboneliğin detay görünümü, aktif/pasif geçişi, düzenleme ve silme.

---

## Kurulum ve Çalıştırma Adımları

### Gereksinimler
- Node.js (LTS önerilir) ve npm
- Expo Go uygulaması (fiziksel cihazda test için) veya Android/iOS emülatörü

### Adımlar

```bash
# 1. Depoyu klonlayın
git clone <repo-url>
cd BGP201-250408011-250408010-Abonelik_Y-netim_Sistemi

# 2. Bağımlılıkları yükleyin
npm install

# 3. TypeScript tip kontrolünü çalıştırın
npx tsc --noEmit

# 4. Expo geliştirme sunucusunu başlatın
npx expo start
```

> **Demo Giriş Bilgisi:** Giriş ekranındaki **"Demo Modunda Giriş"** butonunu kullanabilir veya `demo@abonelik.com` / `123456` bilgileriyle giriş yapabilirsiniz.

---

## Klasör Yapısı

```text
├── App.tsx                       # ErrorBoundary ve Context Provider sarmalaması
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.tsx     # Global çalışma zamanı hata yakalayıcı
│   │   ├── CustomInput.tsx
│   │   ├── EmptyState.tsx
│   │   ├── FilterChip.tsx
│   │   └── SubscriptionCard.tsx
│   ├── constants/
│   │   └── theme.ts              # Light/Dark renk paletleri, SPACING, FONT_SIZES, BORDER_RADIUS
│   ├── context/
│   │   ├── AuthContext.tsx       # Oturum durumu ve kimlik doğrulama aksiyonları
│   │   ├── SubscriptionContext.tsx # Abonelik CRUD, döviz dönüşümü, hatırlatıcı ve veri sıfırlama
│   │   └── ThemeContext.tsx      # Karanlık/Aydınlık tema yönetimi
│   ├── navigation/
│   │   ├── types.ts              # Navigasyon parametre tipleri
│   │   ├── AppNavigator.tsx      # Oturum duyarlı Native Stack navigator
│   │   └── TabNavigator.tsx      # 4 sekmeli Bottom Tab navigator
│   ├── screens/                  # 7 uygulama ekranı
│   ├── services/
│   │   ├── firebase.ts           # Firebase Auth REST + Türkçe hata eşleme
│   │   ├── subscriptionService.ts # Kullanıcı bazlı kalıcı abonelik CRUD ve sıfırlama
│   │   ├── currencyService.ts    # Döviz API + 6 saatlik akıllı önbellek
│   │   ├── notificationService.ts # Expo Notifications yerel hatırlatma servisi
│   │   └── exportService.ts      # Özet / CSV / JSON dışa aktarma ve Share API
│   ├── types/
│   │   └── index.ts              # Ortak TypeScript tip ve arayüz tanımları
│   └── utils/
│       └── validation.ts         # Form doğrulama yardımcıları
```

---

## Ekip Görev Dağılımı

- **Öğrenci 1 (No1):** `App.tsx`, `src/types/index.ts`, `src/constants/theme.ts`, `src/context/` (`ThemeContext.tsx`, `AuthContext.tsx`, `SubscriptionContext.tsx`), `src/navigation/`, `src/components/ErrorBoundary.tsx`, `src/services/` (`firebase.ts`, `subscriptionService.ts`, `currencyService.ts`, `notificationService.ts`, `exportService.ts`), `LoginScreen.tsx`, `RegisterScreen.tsx`, `ProfileScreen.tsx`, `README.md`, `app.json`, `eas.json`.
- **Öğrenci 2 (No2 - Kaan):** `src/utils/validation.ts`, `src/components/` (`CustomInput.tsx`, `EmptyState.tsx`, `FilterChip.tsx`, `SubscriptionCard.tsx`), `HomeScreen.tsx`, `SubscriptionsScreen.tsx`, `AddSubscriptionScreen.tsx`, `SubscriptionDetailScreen.tsx`.

---

## Test Senaryoları / Özellik Kontrol Listesi

Sunum ve son kontroller sırasında doğrulanması gereken temel senaryolar:

- [ ] **Giriş & Kayıt:** Yeni kullanıcı kaydı oluşturma, hatalı şifre/e-posta durumunda Türkçe uyarı görme, demo modunda giriş yapma ve "Şifremi Unuttum?" akışını test etme.
- [ ] **Oturum Kalıcılığı & Çıkış:** Uygulama kapatılıp açıldığında oturumun hatırlanması; çıkış yapıldığında `LoginScreen` ekranına dönülmesi ve zamanlanmış bildirimlerin temizlenmesi.
- [ ] **Abonelik Ekleme / Düzenleme / Silme:** Yeni abonelik ekleme, detay ekranından düzenleme, aktif/pasif durumunu değiştirme ve silme işlemlerinin kalıcı olarak kaydedilmesi.
- [ ] **Filtreleme & Arama:** Abonelikler ekranında arama çubuğu ve kategori filtre çipleri ile listenin anlık filtrelenmesi.
- [ ] **Para Birimi Dönüşümü & Kur Güncelleme:** Profil ekranından rapor para birimini (`TRY`, `USD`, `EUR`) değiştirip toplam tutarın güncellenmesi ve manuel "Kurları Güncelle" butonunun çevrimiçi/çevrimdışı durumda hatasız çalışması.
- [ ] **Karanlık / Aydınlık Tema:** Profil ekranındaki tema anahtarı ile tüm ekranlarda ve navigasyon çubuğunda renklerin anlık değişmesi.
- [ ] **Yerel Bildirim & Veri Dışa Aktarma:** Ödeme hatırlatıcılarının (`1 / 3 / 7 gün` önce) açılıp kapatılması, verilerin `Özet / CSV / JSON` olarak paylaşılması ve "Tüm Verileri Sıfırla" akışının doğrulanması.
