-- =============================================
-- SEGMENTS
-- =============================================

INSERT INTO segments (id, name, description, type, is_frozen) VALUES
  ('11111111-0000-0000-0000-000000000001',
   'აქტიური მყიდველები',
   'ბოლო 30 დღეში ჰქონდა მინიმუმ 1 ტრანზაქცია',
   'dynamic', FALSE),

  ('11111111-0000-0000-0000-000000000002',
   'VIP კლიენტები',
   'ბოლო 60 დღეში შესყიდვების ჯამი > 5000₾',
   'dynamic', FALSE),

  ('11111111-0000-0000-0000-000000000003',
   'რისკ-ჯგუფი',
   'VIP კლიენტი, რომელსაც 90+ დღე არაფერი უყიდია',
   'dynamic', FALSE),

  ('11111111-0000-0000-0000-000000000004',
   'მარტის კამპანიის აუდიტორია',
   'დაფიქსირდა 1 მარტს — სტატიკური სეგმენტი',
   'static', TRUE);

-- =============================================
-- SEGMENT RULES
-- =============================================

-- სეგმ. 1: ბოლო 30 დღეში ≥1 ტრანზაქცია
INSERT INTO segment_rules (segment_id, rule_type, operator, value) VALUES
  ('11111111-0000-0000-0000-000000000001',
   'transaction_days', 'lte', '30');

-- სეგმ. 2: ბოლო 60 დღეში total_spent ≥ 5000
INSERT INTO segment_rules (segment_id, rule_type, operator, value) VALUES
  ('11111111-0000-0000-0000-000000000002',
   'min_spent_days', 'gte', '{"amount": 5000, "days": 60}');

-- სეგმ. 3: in_segment VIP + no_activity 90 დღე
INSERT INTO segment_rules (segment_id, rule_type, operator, value) VALUES
  ('11111111-0000-0000-0000-000000000003',
   'in_segment', 'eq', '"11111111-0000-0000-0000-000000000002"');

INSERT INTO segment_rules (segment_id, rule_type, operator, value) VALUES
  ('11111111-0000-0000-0000-000000000003',
   'no_activity_days', 'gte', '90');

-- =============================================
-- CLIENTS (50 ცალი)
-- =============================================

INSERT INTO clients (id, name, email, status, total_spent, updated_at) VALUES
  ('cccccccc-0000-0000-0000-000000000001', 'ნინო კახიანი',    'nino.k@example.com',    'active', 12500.00, NOW() - INTERVAL '5 days'),
  ('cccccccc-0000-0000-0000-000000000002', 'გიორგი ბერიძე',   'giorgi.b@example.com',  'active',  7800.50, NOW() - INTERVAL '2 days'),
  ('cccccccc-0000-0000-0000-000000000003', 'მარიამ ჯაფარიძე', 'mariam.j@example.com',  'active',  6200.00, NOW() - INTERVAL '10 days'),
  ('cccccccc-0000-0000-0000-000000000004', 'დავით ქობულიძე',  'davit.q@example.com',   'active',  5100.75, NOW() - INTERVAL '95 days'),
  ('cccccccc-0000-0000-0000-000000000005', 'ანა სურმავა',     'ana.s@example.com',     'active',  5500.00, NOW() - INTERVAL '100 days'),
  ('cccccccc-0000-0000-0000-000000000006', 'ლუკა მელიქიძე',   'luka.m@example.com',    'active',  3200.00, NOW() - INTERVAL '15 days'),
  ('cccccccc-0000-0000-0000-000000000007', 'სოფო ელიავა',     'sofo.e@example.com',    'active',  8900.00, NOW() - INTERVAL '110 days'),
  ('cccccccc-0000-0000-0000-000000000008', 'ბექა ხარაბაძე',   'beka.x@example.com',    'active',  1200.00, NOW() - INTERVAL '3 days'),
  ('cccccccc-0000-0000-0000-000000000009', 'ირმა კვარაცხელია','irma.kv@example.com',   'active',   450.00, NOW() - INTERVAL '20 days'),
  ('cccccccc-0000-0000-0000-000000000010', 'ზურა ლომიძე',     'zura.l@example.com',    'active',  9200.00, NOW() - INTERVAL '92 days'),
  ('cccccccc-0000-0000-0000-000000000011', 'თეა ბოჭორიძე',    'tea.bo@example.com',    'active',  2100.00, NOW() - INTERVAL '8 days'),
  ('cccccccc-0000-0000-0000-000000000012', 'ნიკა ღვინიანიძე', 'nika.gh@example.com',   'active',  6800.00, NOW() - INTERVAL '98 days'),
  ('cccccccc-0000-0000-0000-000000000013', 'მაკა ცქიტიშვილი', 'maka.ts@example.com',   'active',   780.00, NOW() - INTERVAL '25 days'),
  ('cccccccc-0000-0000-0000-000000000014', 'შოთა კიკნაველიძე','shota.kik@example.com', 'active', 11200.00, NOW() - INTERVAL '4 days'),
  ('cccccccc-0000-0000-0000-000000000015', 'ეკა ქართველიშვილი','eka.qar@example.com',  'active',  5300.00, NOW() - INTERVAL '105 days'),
  ('cccccccc-0000-0000-0000-000000000016', 'ვახო ნოზაძე',     'vakho.n@example.com',   'active',   320.00, NOW() - INTERVAL '12 days'),
  ('cccccccc-0000-0000-0000-000000000017', 'ხათია ჩოლოყაშვილი','khatia.ch@example.com','active',  4100.00, NOW() - INTERVAL '45 days'),
  ('cccccccc-0000-0000-0000-000000000018', 'სანდრო ჯიქია',    'sandro.j@example.com',  'active',  7300.00, NOW() - INTERVAL '88 days'),
  ('cccccccc-0000-0000-0000-000000000019', 'ლელა მგელაძე',    'lela.mg@example.com',   'active',   200.00, NOW() - INTERVAL '60 days'),
  ('cccccccc-0000-0000-0000-000000000020', 'გიგა ხუბუა',      'giga.xub@example.com',  'active',  5700.00, NOW() - INTERVAL '120 days'),
  ('cccccccc-0000-0000-0000-000000000021', 'ნათია ბარბაქაძე',  'natia.b@example.com',   'active',  1500.00, NOW() - INTERVAL '7 days'),
  ('cccccccc-0000-0000-0000-000000000022', 'ოთარ დვალი',       'otar.d@example.com',    'active',  6100.00, NOW() - INTERVAL '93 days'),
  ('cccccccc-0000-0000-0000-000000000023', 'ცირა ჩხენკელი',   'tsira.ch@example.com',  'active',   900.00, NOW() - INTERVAL '18 days'),
  ('cccccccc-0000-0000-0000-000000000024', 'ვასო ქობალია',     'vaso.qob@example.com',  'active',  8400.00, NOW() - INTERVAL '96 days'),
  ('cccccccc-0000-0000-0000-000000000025', 'ელენე ხელაშვილი', 'elene.x@example.com',   'active',  3600.00, NOW() - INTERVAL '22 days'),
  ('cccccccc-0000-0000-0000-000000000026', 'კობა ლაბაძე',      'koba.lab@example.com',  'active',  5200.00, NOW() - INTERVAL '102 days'),
  ('cccccccc-0000-0000-0000-000000000027', 'ნინო ხიდაშელი',   'nino.xid@example.com',  'active',   650.00, NOW() - INTERVAL '14 days'),
  ('cccccccc-0000-0000-0000-000000000028', 'გიო სახელიძე',     'gio.sax@example.com',   'active',  9800.00, NOW() - INTERVAL '115 days'),
  ('cccccccc-0000-0000-0000-000000000029', 'მარი ბეროშვილი',   'mari.ber@example.com',  'active',   400.00, NOW() - INTERVAL '35 days'),
  ('cccccccc-0000-0000-0000-000000000030', 'ლაშა ნიჟარაძე',   'lasha.n@example.com',   'active',  7100.00, NOW() - INTERVAL '91 days'),
  ('cccccccc-0000-0000-0000-000000000031', 'ქეთი ბეგიაშვილი', 'keti.beg@example.com',  'active',  2800.00, NOW() - INTERVAL '9 days'),
  ('cccccccc-0000-0000-0000-000000000032', 'ნუნუ ჩიხლაძე',    'nunu.ch@example.com',   'active',  5900.00, NOW() - INTERVAL '108 days'),
  ('cccccccc-0000-0000-0000-000000000033', 'მიხეილ ფხაკაძე',  'mixeil.f@example.com',  'active',   100.00, NOW() - INTERVAL '28 days'),
  ('cccccccc-0000-0000-0000-000000000034', 'სოსო ჩოჩელი',      'soso.ch@example.com',   'active',  6500.00, NOW() - INTERVAL '97 days'),
  ('cccccccc-0000-0000-0000-000000000035', 'ვერა ქსოვრელი',   'vera.q@example.com',    'active',  1800.00, NOW() - INTERVAL '11 days'),
  ('cccccccc-0000-0000-0000-000000000036', 'ეთო გიორგობიანი', 'eto.g@example.com',     'active',  5050.00, NOW() - INTERVAL '112 days'),
  ('cccccccc-0000-0000-0000-000000000037', 'ბადრი ყიფიანი',    'badri.q@example.com',   'active',   750.00, NOW() - INTERVAL '16 days'),
  ('cccccccc-0000-0000-0000-000000000038', 'ნია ჭანტურია',     'nia.ch@example.com',    'active', 10500.00, NOW() - INTERVAL '99 days'),
  ('cccccccc-0000-0000-0000-000000000039', 'გია ღლონტი',       'gia.gh@example.com',    'active',   280.00, NOW() - INTERVAL '40 days'),
  ('cccccccc-0000-0000-0000-000000000040', 'ლიკა ბაქრაძე',    'lika.b@example.com',    'active',  6300.00, NOW() - INTERVAL '106 days'),
  ('cccccccc-0000-0000-0000-000000000041', 'ზაზა ჩხიკვაძე',   'zaza.ch@example.com',   'active',  1100.00, NOW() - INTERVAL '6 days'),
  ('cccccccc-0000-0000-0000-000000000042', 'ნანა გოგოხია',     'nana.go@example.com',   'active',  5800.00, NOW() - INTERVAL '118 days'),
  ('cccccccc-0000-0000-0000-000000000043', 'ვანო წიქარიძე',    'vano.ts@example.com',   'active',   520.00, NOW() - INTERVAL '23 days'),
  ('cccccccc-0000-0000-0000-000000000044', 'ხვიჩა ბაქრაძე',   'khvicha.b@example.com', 'active',  7600.00, NOW() - INTERVAL '94 days'),
  ('cccccccc-0000-0000-0000-000000000045', 'ნინი გაბლიანი',    'nini.ga@example.com',   'active',   370.00, NOW() - INTERVAL '17 days'),
  ('cccccccc-0000-0000-0000-000000000046', 'ირაკლი ხმალაძე',  'irakli.x@example.com',  'active',  5400.00, NOW() - INTERVAL '103 days'),
  ('cccccccc-0000-0000-0000-000000000047', 'სალომე ზარქუა',   'salome.z@example.com',  'active',  2400.00, NOW() - INTERVAL '13 days'),
  ('cccccccc-0000-0000-0000-000000000048', 'ლომ-ალი მამულაშვილი','lomal.m@example.com','active',  6700.00, NOW() - INTERVAL '116 days'),
  ('cccccccc-0000-0000-0000-000000000049', 'ია ხუციშვილი',     'ia.x@example.com',      'active',   180.00, NOW() - INTERVAL '32 days'),
  ('cccccccc-0000-0000-0000-000000000050', 'მერაბ სიხარულიძე', 'merab.s@example.com',   'active',  5600.00, NOW() - INTERVAL '107 days');

-- =============================================
-- TRANSACTIONS
-- =============================================

-- კლიენტები, რომლებიც ბოლო 30 დღეში ყიდულობდნენ (segment 1)
INSERT INTO transactions (client_id, amount, occurred_at) VALUES
  ('cccccccc-0000-0000-0000-000000000001', 1500.00, NOW() - INTERVAL '5 days'),
  ('cccccccc-0000-0000-0000-000000000002',  800.50, NOW() - INTERVAL '2 days'),
  ('cccccccc-0000-0000-0000-000000000003',  600.00, NOW() - INTERVAL '10 days'),
  ('cccccccc-0000-0000-0000-000000000006',  320.00, NOW() - INTERVAL '15 days'),
  ('cccccccc-0000-0000-0000-000000000008',  120.00, NOW() - INTERVAL '3 days'),
  ('cccccccc-0000-0000-0000-000000000009',   45.00, NOW() - INTERVAL '20 days'),
  ('cccccccc-0000-0000-0000-000000000011',  210.00, NOW() - INTERVAL '8 days'),
  ('cccccccc-0000-0000-0000-000000000013',   78.00, NOW() - INTERVAL '25 days'),
  ('cccccccc-0000-0000-0000-000000000014', 1120.00, NOW() - INTERVAL '4 days'),
  ('cccccccc-0000-0000-0000-000000000016',   32.00, NOW() - INTERVAL '12 days'),
  ('cccccccc-0000-0000-0000-000000000021',  150.00, NOW() - INTERVAL '7 days'),
  ('cccccccc-0000-0000-0000-000000000023',   90.00, NOW() - INTERVAL '18 days'),
  ('cccccccc-0000-0000-0000-000000000025',  360.00, NOW() - INTERVAL '22 days'),
  ('cccccccc-0000-0000-0000-000000000027',   65.00, NOW() - INTERVAL '14 days'),
  ('cccccccc-0000-0000-0000-000000000031',  280.00, NOW() - INTERVAL '9 days'),
  ('cccccccc-0000-0000-0000-000000000033',   10.00, NOW() - INTERVAL '28 days'),
  ('cccccccc-0000-0000-0000-000000000035',  180.00, NOW() - INTERVAL '11 days'),
  ('cccccccc-0000-0000-0000-000000000037',   75.00, NOW() - INTERVAL '16 days'),
  ('cccccccc-0000-0000-0000-000000000041',  110.00, NOW() - INTERVAL '6 days'),
  ('cccccccc-0000-0000-0000-000000000043',   52.00, NOW() - INTERVAL '23 days'),
  ('cccccccc-0000-0000-0000-000000000045',   37.00, NOW() - INTERVAL '17 days'),
  ('cccccccc-0000-0000-0000-000000000047',  240.00, NOW() - INTERVAL '13 days');

-- VIP კლიენტების ბოლო 60 დღის ტრანზაქციები (segment 2 — > 5000₾)
INSERT INTO transactions (client_id, amount, occurred_at) VALUES
  ('cccccccc-0000-0000-0000-000000000001', 5000.00, NOW() - INTERVAL '40 days'),
  ('cccccccc-0000-0000-0000-000000000002', 3500.00, NOW() - INTERVAL '35 days'),
  ('cccccccc-0000-0000-0000-000000000003', 3000.00, NOW() - INTERVAL '50 days'),
  ('cccccccc-0000-0000-0000-000000000014', 5500.00, NOW() - INTERVAL '30 days'),
  ('cccccccc-0000-0000-0000-000000000018', 7300.00, NOW() - INTERVAL '55 days');

-- =============================================
-- STATIC SEGMENT SNAPSHOT (მარტის კამპანია)
-- ფიქსირებული 20 კლიენტი — არ შეიცვლება
-- =============================================

INSERT INTO segment_snapshots (segment_id, client_id, added_at) VALUES
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000001', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000003', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000005', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000007', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000009', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000011', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000013', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000015', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000017', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000019', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000021', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000023', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000025', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000027', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000029', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000031', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000033', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000035', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000037', NOW() - INTERVAL '75 days'),
  ('11111111-0000-0000-0000-000000000004', 'cccccccc-0000-0000-0000-000000000039', NOW() - INTERVAL '75 days');
