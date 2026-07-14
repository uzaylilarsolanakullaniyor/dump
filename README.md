# SolFlow

Solana tokenlerinde net alış akışı, hacim ivmesi, fiyat yükselişi ve likidite artışını izleyen canlı piyasa radarı.

## Özellikler

- Jupiter Tokens V2 üzerinden 5 dk, 1 saat, 6 saat ve 24 saat verisi
- Net para girişi, hacim patlaması, en çok yükselenler ve likidite artışı sıralamaları
- Minimum likidite ve Organic Score filtreleri
- Şüpheli token, açık mint/freeze yetkisi, yüksek top-holder ve dev sahipliği filtresi
- 60 saniyede bir otomatik yenileme
- Sunucu tarafında 45 saniyelik cache; ziyaretçiler doğrudan Jupiter API anahtarını görmez
- Masaüstü ve mobil uyumlu arayüz

## Yerel çalışma

Node.js 22.13 veya üstü gerekir.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Jupiter API anahtarı prototipte isteğe bağlıdır. Üretimde ücretsiz bir anahtar oluşturup `.env.local` içindeki `JUPITER_API_KEY` değerine eklemek önerilir.

## Vercel + GitHub

1. Bu klasörü yeni bir GitHub reposuna gönder.
2. Vercel'de `Add New Project` ile repoyu bağla.
3. Vercel Project Settings → Environment Variables bölümüne `JUPITER_API_KEY` ekle.
4. Deploy et. Bundan sonra GitHub'a yapılan her push Vercel'i otomatik günceller.

`vercel.json` standart Next.js üretim derlemesini kullanacak şekilde hazırdır.
