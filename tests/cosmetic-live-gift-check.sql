BEGIN;
INSERT INTO auth.users(id,email,aud,role,created_at,updated_at) VALUES
('aa102200-0000-4000-8000-000000000001','cosmetic-qa-one@example.invalid','authenticated','authenticated',now(),now()),
('aa102200-0000-4000-8000-000000000002','cosmetic-qa-two@example.invalid','authenticated','authenticated',now(),now());
SELECT set_config('request.jwt.claim.sub','aa102200-0000-4000-8000-000000000001',true);
SET LOCAL ROLE authenticated;
SELECT public.add_custom_gift('aa102200-0000-4000-8000-000000000003','[{"variant_id":"4975bf47-2bc0-5b85-8a06-c2f5f7e07b3d","quantity":1},{"variant_id":"c70ae8c4-e23b-50de-8a6f-5810827ef256","quantity":1}]','Rollback-only gift test');
SELECT public.add_custom_gift('aa102200-0000-4000-8000-000000000003','[{"variant_id":"4975bf47-2bc0-5b85-8a06-c2f5f7e07b3d","quantity":1}]','Retry');
DO $$ BEGIN
 IF (SELECT count(*) FROM public.cart_custom_gifts)<>1 THEN RAISE EXCEPTION 'Gift idempotency failed'; END IF;
 IF (SELECT count(*) FROM public.cart_custom_gift_items)<>2 THEN RAISE EXCEPTION 'Gift grouping failed'; END IF;
 IF public.is_admin() THEN RAISE EXCEPTION 'Ordinary customer has admin access'; END IF;
 IF has_table_privilege('authenticated','public.cart_custom_gifts','INSERT') THEN RAISE EXCEPTION 'Direct gift writes allowed'; END IF;
END $$;
SELECT public.create_support_ticket('Cosmetic rollback QA','This is a rollback-only support isolation test',null);
SELECT set_config('request.jwt.claim.sub','aa102200-0000-4000-8000-000000000002',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.cart_custom_gifts) OR EXISTS(SELECT 1 FROM public.cart_custom_gift_items) OR EXISTS(SELECT 1 FROM public.support_tickets) THEN RAISE EXCEPTION 'Cross-customer isolation failed'; END IF;
END $$;
SELECT public.remove_custom_gift('aa102200-0000-4000-8000-000000000003');
SELECT set_config('request.jwt.claim.sub','aa102200-0000-4000-8000-000000000001',true);
DO $$ DECLARE result record; retry record; BEGIN
 IF (SELECT count(*) FROM public.cart_custom_gifts)<>1 THEN RAISE EXCEPTION 'Other customer removed gift'; END IF;
 SELECT * INTO result FROM public.checkout_order('{"full_name":"QA test","line1":"Rollback only","city":"Test","country":"Pakistan","phone":"03001234567"}','aa102200-0000-4000-8000-000000000004');
 IF result.total_cents<>395000 THEN RAISE EXCEPTION 'Wrong gift total: %',result.total_cents; END IF;
 IF (SELECT count(*) FROM public.order_items WHERE order_id=result.order_id AND custom_gift_id='aa102200-0000-4000-8000-000000000003' AND custom_gift_message='Rollback-only gift test')<>2 THEN RAISE EXCEPTION 'Gift order snapshot failed'; END IF;
 SELECT * INTO retry FROM public.checkout_order('{"full_name":"QA test","line1":"Rollback only","city":"Test","country":"Pakistan"}','aa102200-0000-4000-8000-000000000004');
 IF retry.order_id<>result.order_id THEN RAISE EXCEPTION 'Checkout retry duplicated order'; END IF;
 IF EXISTS(SELECT 1 FROM public.cart_custom_gifts) THEN RAISE EXCEPTION 'Gift cart not cleared'; END IF;
 IF (SELECT stock FROM public.product_variants WHERE id='4975bf47-2bc0-5b85-8a06-c2f5f7e07b3d')<>19 THEN RAISE EXCEPTION 'Gift stock decrement failed'; END IF;
END $$;
RESET ROLE;
SELECT 'PASS: gift grouping, idempotency, customer isolation, support isolation, checkout total PKR 3950, order gift snapshots, stock decrement and retry safety. All fixtures rolled back.' as verification;
ROLLBACK;
