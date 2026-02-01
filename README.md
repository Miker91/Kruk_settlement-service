# Settlement Service

Mikroserwis zarządzający ugodami i harmonogramami spłat w systemie Kruk S.A.

## Opis

Settlement Service obsługuje:
- Tworzenie propozycji ugód
- Zarządzanie harmonogramami rat
- Rejestrowanie płatności rat
- Monitorowanie zaległości

## API Endpoints

| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | /api/settlements | Lista ugód z filtrami |
| GET | /api/settlements/:id | Szczegóły ugody |
| GET | /api/settlements/:id/installments | Harmonogram rat |
| POST | /api/settlements | Utwórz ugodę |
| POST | /api/settlements/generate-proposal | Wygeneruj propozycję |
| POST | /api/settlements/:id/accept | Akceptuj ugodę |
| POST | /api/settlements/:id/installments/:n/pay | Zarejestruj płatność raty |
| DELETE | /api/settlements/:id | Anuluj ugodę |

## Statusy ugód

| Status | Opis |
|--------|------|
| PROPOSED | Propozycja wysłana |
| ACTIVE | Aktywna - płatności wg harmonogramu |
| DELINQUENT | Zaległa - opóźnienie w płatnościach |
| DEFAULTED | Zerwana - brak płatności |
| COMPLETED | Zakończona - wszystko spłacone |
| CANCELLED | Anulowana |

## Uruchomienie

```bash
# Development
npm install
npm run dev

# Production
npm run build
npm start

# Docker
docker build -t settlement-service .
docker run -p 3002:3002 settlement-service
```

## Zmienne środowiskowe

| Zmienna | Domyślna | Opis |
|---------|----------|------|
| PORT | 3002 | Port serwisu |
| RABBITMQ_URL | amqp://localhost:5672 | URL RabbitMQ |
| CASE_SERVICE_URL | http://case-service:3001 | URL case-service |

## Przykłady

### Wygenerowanie propozycji ugody

```bash
curl -X POST http://localhost:3002/api/settlements/generate-proposal \
  -H "Content-Type: application/json" \
  -d '{
    "caseId": "CASE-2024-001",
    "debtorId": "DBT-12345",
    "originalDebt": 15000,
    "discountPercent": 10,
    "months": 12
  }'
```

### Pobranie harmonogramu rat

```bash
curl http://localhost:3002/api/settlements/SETT-001/installments
```
