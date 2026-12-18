# Gerçek ses kayıtları (isteğe bağlı)

Oyun bu klasörde ses kaydı bulursa yapay sesin yerine onu çalar. Kayıt yoksa sesler tarayıcıda üretilir.

1. Kayıtları bu klasöre koy (mp3, ogg ya da wav).
2. Aynı klasöre `liste.json` adında bir dosya oluştur ve hangi sesin hangi dosya olduğunu yaz:

```json
{
  "kasik": "kasik-bardak.mp3",
  "karistirma": "cay-karistirma.mp3",
  "dokme": "cay-dokme-dongu.mp3",
  "fokurtu": "cezve-fokurtu.mp3",
  "kasa": "eski-yazar-kasa.mp3",
  "para": "bozuk-para.mp3",
  "kapi": "kapi-zili.mp3",
  "tabak": "bardak-tabaga.mp3",
  "tasma": "tasma.mp3",
  "yikama": "bulasik.mp3",
  "tavla": "tavla-zar.mp3",
  "ortam": "kahvehane-ortam-dongu.mp3"
}
```

- `dokme` ve `ortam` döngü olarak çalınır; başı ve sonu birbirine pürüzsüz bağlanan kayıtlar seç.
- Hepsini koymak zorunda değilsin. Hangisi varsa o kullanılır, olmayanlar yapay kalır.
- Telif sorunu olmaması için kendi kaydını kullan ya da CC0 (kamu malı) lisanslı kayıtları seç (ör. freesound.org'da "CC0" filtresi).
- Dosya başına 300 KB altı yeterli; kısa ve sessizliği kırpılmış kayıtlar en iyisi.

## Şu an kullanılan kayıtlar (hepsi CC0, kamu malı — atıf gerekmez, teşekkür olarak listelendi)

| Ad | Kaynak |
|---|---|
| ortam | BigSoundBank — Coffee shop at the Capucins (2561), 6 sn döngü |
| dokme | BigSoundBank — Cold/Hot water in mug (1156), 2 sn döngü |
| kasik | BigSoundBank — Spoon in a mug empty (0411), tek şıngırtı |
| karistirma | BigSoundBank — Spoon in a mug empty (0411), karıştırma |
| tabak | BigSoundBank — Glass placed on table (1204) |
| para | BigSoundBank — Coins 1 (0193) |
| gazozac | BigSoundBank — Bottle of beer, opening 3 (1932) |
| kopuk | BigSoundBank — Sparkling water (0230) |
| kedi | BigSoundBank — Meow cat 1 (1889) |
| buz | Freesound — KenRT, cocktail (319994) |
| gol | Freesound — FoolBoyMedia, Crowd Cheer (397434) |

Kayıtlar kırpıldı, tek kanala indirildi, ses seviyeleri eşitlendi; ortam ve dökme sesleri pürüzsüz döngü olacak şekilde birleştirildi.
