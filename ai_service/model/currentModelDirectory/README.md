# Current Model Directory

Bu klasor AI servisinin aktif olarak kullanacagi model dosyalarini tutar.

Gerekli dosya isimleri:
- `rf_model.joblib`
- `xgb_model.joblib`
- `meta_learner.joblib`

Yeni bir model setine gecmek icin bu klasorde ayni dosya isimleri ile degistirme yapman yeterlidir.

Opsiyonel: Farkli bir klasor kullanmak istersen `AI_MODEL_DIR` environment variable tanimlayabilirsin.
