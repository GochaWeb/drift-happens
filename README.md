# Drift Happens

სეგმენტების delta სისტემა — NestJS + Angular + PostgreSQL + BullMQ

## გაშვება

```bash
# Prerequisites: Docker Desktop
git clone <repo>
cd drift-happens
docker compose up --build
```

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000/api
- **WebSocket**: ws://localhost:3000/events

---

## არქიტექტურა

```
[Angular UI] ←──WebSocket (Socket.IO)──← [NestJS API]
                                               │
                        ┌──────────────────────┤
                        │                      │
                  [PostgreSQL]            [BullMQ/Redis]
                        │                      │
                  5 ცხრილი:           [EvaluationProcessor]
                  clients                      │
                  segments              evaluate → delta
                  segment_rules                │
                  segment_snapshots     cascade → dependents
                  delta_log
```

### სიგნალის გზა

```
მონაცემი შეიცვალა
  → SimulationController
  → BullMQ queue (jobId=segmentId, delay=300ms debounce)
  → EvaluationProcessor.process()
      → EvaluatorService.evaluate()   ← SQL INTERSECT
      → DeltaService.applyDelta()     ← Set difference + DB update
      → EventsGateway.emitDelta()     ← Socket.IO emit
      → triggerDependents()           ← Cascade re-queue
```

### Debounce და Batch სტრატეგია

BullMQ-ს `jobId` deduplication-ს ვიყენებთ: `jobId = eval-${segmentId}`.
300ms-ში თუ 500 event მოვიდა ერთ სეგმენტზე — მხოლოდ 1 evaluation
გაეშვება. ეს anti-thundering-herd pattern-ია.

Bulk import-ისთვის (50K): `delay=500ms` + batch insert chunk-ებად (200
ჩანაწერი ერთდროულად).

### Static Segment Guard

`EvaluationProcessor`-ი პირველ რიგში `segment.isFrozen`-ს ამოწმებს.
`true` → skip. სტატიკური სეგმენტი მხოლოდ ხელით განახლდება:

```
POST /api/segments/:id/unfreeze-and-refresh
  → isFrozen = false
  → manual queue job
  → evaluate → delta
  → isFrozen = true (re-freeze)
```

### Cascade

სეგმენტი B-ს აქვს `in_segment` წესი A-ზე.
A-ს delta-ს შემდეგ `triggerDependents(A.id)` პოულობს B-ს
`segment_rules` ცხრილიდან და ამატებს queue-ში.

---

## API Reference

| Method | Path | აღწერა |
|--------|------|---------|
| GET | /api/segments | სეგმენტების სია + memberCount |
| GET | /api/segments/:id | სეგმენტი |
| GET | /api/segments/:id/members | სეგმენტის კლიენტები |
| GET | /api/segments/:id/delta | delta ლოგი |
| POST | /api/simulate/transaction | ახალი ტრანზაქცია |
| POST | /api/simulate/advance-time | დროის სიმულაცია |
| POST | /api/simulate/field-update | ველის განახლება |
| POST | /api/simulate/bulk | bulk სიმულაცია |

## სეგმენტები (seed)

| სეგმენტი | ტიპი | წესი |
|---------|------|------|
| აქტიური მყიდველები | dynamic | ≥1 tx ბოლო 30 დღეში |
| VIP კლიენტები | dynamic | ≥5000₾ ბოლო 60 დღეში |
| რისკ-ჯგუფი | dynamic | VIP ∩ 90+ დღე უმოქმედო |
| მარტის კამპანია | static/frozen | ფიქსირებული 20 კლიენტი |
