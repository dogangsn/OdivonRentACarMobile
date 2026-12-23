# Odivon Rent A Car — Personel mobil uygulaması

Kiralama firması personelinin sahada kullandığı iOS/Android uygulaması. Expo (React Native) + TypeScript,
web panelle aynı MainAPI (`https://mainapi.odivon.com/api/v1`) ve aynı Firebase Auth hesapları.

Plan: https://claude.ai/artifact/At2yiwMjFHdrrYhF3qgKcG

## Çalıştırma

```bash
npm install
npx expo start          # Expo Go veya development build ile QR kodu okut
npm run typecheck
npm run lint
npm test
```

Başka bir API ile denemek için: `EXPO_PUBLIC_API_BASE_URL=https://... npx expo start`.

## Yapı

```
src/app/            Expo Router ekranları
  (auth)/login.tsx  Firebase e-posta/şifre girişi
  (app)/            Sekmeler: Bugün, Rezervasyonlar, Araçlar, Müşteriler, Profil
src/api/            fetch istemcisi ({success,data} açma, hata eşleme), MainAPI tipleri, TanStack Query hook'ları
src/auth/           Firebase, oturum (Zustand), hata mesajları
src/ui/             Tema (web paneldeki Tailwind renkleri, koyu tema) ve ortak bileşenler
src/i18n/           Durum etiketleri (TR)
src/lib/            Biçimlendirme (İstanbul saati), yardımcılar
```

## Notlar

- Tipler `src/api/types.ts` içinde doğrudan MainAPI'nin `rentacar.types.ts` alan adlarıyla yazıldı.
- MainAPI liste uçları en fazla 500 kayıt döner; sayfalama yok.
- Her istekte `X-Client-Version` ve `X-Client-Platform` başlıkları gider.
- Sürüm: `MAJOR.MINOR.<commit sayısı>` (web panelle aynı kural), EAS ile derlenirken ayarlanacak.

## Yol haritası

- Faz 1a (bu commit): giriş, şube seçimi, Bugün özeti, rezervasyon/araç/müşteri listeleri.
- Faz 1b: teslim (check-out) ve iade sihirbazı, hasar fotoğrafı, imza. MainAPI'de detay uçları ve fotoğraf yükleme gerekiyor.
- Faz 2: push bildirimleri (`@react-native-firebase/messaging`, development build), tahsilat, destek.
