# Krishivex AI — ML Integration

This backend is the application layer for the Krishivex AI project. The existing Python ML work remains in the main project under `ml/` and should be copied beside this backend when restoring the full project.

Recommended API boundary:
- `POST /api/ml/crop-recommendation`
- `POST /api/ml/disease-detection`
- `POST /api/ml/yield-prediction`
- `POST /api/ml/market-prediction`

The exact trained model filenames are intentionally not hard-coded here because the original `ml/models` directory was outside the deleted frontend/backend folders. Connect these routes to the existing Python inference scripts/models after restoring the main `ml/` directory.

Do not commit `.env`; use `.env.example` as the safe template.
