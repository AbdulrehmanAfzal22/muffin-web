-- Apply to the separate Cosmetics project AFTER its existing migrations.
-- Transactional extension: existing product carts and payment entry points remain supported.
begin;
create table public.cart_custom_gifts(
 id uuid primary key,user_id uuid not null references public.carts(user_id) on delete cascade,
 message text not null default '' check(length(message)<=400),created_at timestamptz not null default now()
);
create index cart_custom_gifts_user_idx on public.cart_custom_gifts(user_id);
create table public.cart_custom_gift_items(
 gift_id uuid not null references public.cart_custom_gifts(id) on delete cascade,
 variant_id uuid not null references public.product_variants(id) on delete restrict,
 quantity integer not null check(quantity between 1 and 99),primary key(gift_id,variant_id)
);
create index cart_custom_gift_items_variant_idx on public.cart_custom_gift_items(variant_id);
alter table public.cart_custom_gifts enable row level security;
alter table public.cart_custom_gift_items enable row level security;
create policy gift_owner_read on public.cart_custom_gifts for select to authenticated using(user_id=(select auth.uid()));
create policy gift_items_owner_read on public.cart_custom_gift_items for select to authenticated using(exists(select 1 from public.cart_custom_gifts g where g.id=gift_id and g.user_id=(select auth.uid())));
revoke all on public.cart_custom_gifts,public.cart_custom_gift_items from public,anon,authenticated;
grant select on public.cart_custom_gifts,public.cart_custom_gift_items to authenticated;
alter table public.order_items add column custom_gift_id uuid;
alter table public.order_items add column custom_gift_message text check(length(custom_gift_message)<=400);

-- Internal projection only. No caller may pass another user's ID through a public endpoint.
create function private.gift_cart_lines(p_user uuid)
returns table(variant_id uuid,quantity integer,gift_id uuid,gift_message text)
language sql stable security invoker set search_path='' as $$
 select ci.variant_id,ci.quantity,null::uuid,null::text from public.cart_items ci where ci.user_id=p_user
 union all
 select gi.variant_id,gi.quantity,g.id,g.message from public.cart_custom_gift_items gi join public.cart_custom_gifts g on g.id=gi.gift_id where g.user_id=p_user;
$$;
revoke all on function private.gift_cart_lines(uuid) from public,anon,authenticated;

create function private.add_custom_gift(p_gift_id uuid,p_items jsonb,p_message text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); item record; existing integer;
begin
 if uid is null then raise exception 'Sign in to create a gift' using errcode='28000';end if;
 if p_gift_id is null or p_items is null or jsonb_typeof(p_items)<>'array' then raise exception 'Choose valid gift products' using errcode='22023';end if;
 if jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>30 then raise exception 'Choose between 1 and 30 different gift options' using errcode='22023';end if;
 if length(coalesce(p_message,''))>400 then raise exception 'Gift messages may contain up to 400 characters' using errcode='22023';end if;
 insert into public.carts(user_id) values(uid) on conflict do nothing;
 perform 1 from public.carts c where c.user_id=uid for update;
 if exists(select 1 from public.cart_custom_gifts g where g.id=p_gift_id and g.user_id=uid) then return p_gift_id;end if;
 if (select count(*) from public.cart_custom_gifts g where g.user_id=uid)>=20 then raise exception 'You may add up to 20 custom gifts to a bag';end if;
 if exists(select 1 from jsonb_to_recordset(p_items) as x(variant_id uuid,quantity integer) where x.variant_id is null or x.quantity is null or x.quantity<1 or x.quantity>99)
 or (select count(distinct x.variant_id) from jsonb_to_recordset(p_items) as x(variant_id uuid))<>jsonb_array_length(p_items) then raise exception 'Choose valid product options and quantities' using errcode='22023';end if;
 -- Match checkout lock order: cart, products by ID, then variants by ID.
 perform p.id from public.products p where p.id in(select pv.product_id from public.product_variants pv join jsonb_to_recordset(p_items) as x(variant_id uuid) on x.variant_id=pv.id) order by p.id for share;
 perform pv.id from public.product_variants pv join jsonb_to_recordset(p_items) as x(variant_id uuid) on x.variant_id=pv.id order by pv.id for share of pv;
 for item in select x.variant_id,x.quantity,pv.stock,pv.active,p.status from jsonb_to_recordset(p_items) as x(variant_id uuid,quantity integer) left join public.product_variants pv on pv.id=x.variant_id left join public.products p on p.id=pv.product_id loop
  if item.status is distinct from 'published' or item.active is distinct from true then raise exception 'A chosen product is no longer available';end if;
  select coalesce(sum(l.quantity),0)::integer into existing from private.gift_cart_lines(uid) l where l.variant_id=item.variant_id;
  if item.quantity+existing>item.stock then raise exception 'Not enough stock for a selected product, including other items in your bag' using errcode='23514';end if;
 end loop;
 insert into public.cart_custom_gifts(id,user_id,message) values(p_gift_id,uid,btrim(coalesce(p_message,'')));
 insert into public.cart_custom_gift_items(gift_id,variant_id,quantity) select p_gift_id,x.variant_id,x.quantity from jsonb_to_recordset(p_items) as x(variant_id uuid,quantity integer);
 return p_gift_id;
end $$;
create function public.add_custom_gift(p_gift_id uuid,p_items jsonb,p_message text default '') returns uuid language sql security invoker set search_path='' as $$select private.add_custom_gift($1,$2,$3);$$;
revoke all on function private.add_custom_gift(uuid,jsonb,text),public.add_custom_gift(uuid,jsonb,text) from public,anon;
grant execute on function private.add_custom_gift(uuid,jsonb,text),public.add_custom_gift(uuid,jsonb,text) to authenticated;

create function private.remove_custom_gift(p_gift_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();begin
 if uid is null then raise exception 'Sign in to update your bag' using errcode='28000';end if;
 perform 1 from public.carts c where c.user_id=uid for update;
 delete from public.cart_custom_gifts g where g.id=p_gift_id and g.user_id=uid;
end $$;
create function public.remove_custom_gift(p_gift_id uuid) returns void language sql security invoker set search_path='' as $$select private.remove_custom_gift($1);$$;
revoke all on function private.remove_custom_gift(uuid),public.remove_custom_gift(uuid) from public,anon;
grant execute on function private.remove_custom_gift(uuid),public.remove_custom_gift(uuid) to authenticated;

-- Repairs against the existing cloth-web schema. No users or catalog data are seeded.
CREATE OR REPLACE FUNCTION private.change_cart(p_variant_id uuid, p_quantity integer, p_operation text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  uid uuid := auth.uid();
  available integer;
  current_quantity integer;
  desired integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  INSERT INTO public.carts(user_id) VALUES(uid) ON CONFLICT DO NOTHING;
  PERFORM 1 FROM public.carts c WHERE c.user_id=uid FOR UPDATE;
  IF p_operation='remove' THEN
    DELETE FROM public.cart_items ci WHERE ci.user_id=uid AND ci.variant_id=p_variant_id;
    RETURN;
  END IF;
  IF p_operation NOT IN ('add','set') OR p_quantity IS NULL OR p_quantity<1 OR p_quantity>99 THEN
    RAISE EXCEPTION 'Quantity must be between 1 and 99' USING ERRCODE='22023';
  END IF;
  SELECT pv.stock INTO available FROM public.product_variants pv
  JOIN public.products p ON p.id=pv.product_id
  WHERE pv.id=p_variant_id AND pv.active AND p.status='published' FOR SHARE OF p,pv;
  IF NOT FOUND THEN RAISE EXCEPTION 'This product is no longer available'; END IF;
  SELECT ci.quantity INTO current_quantity FROM public.cart_items ci WHERE ci.user_id=uid AND ci.variant_id=p_variant_id;
  IF p_operation='set' AND NOT FOUND THEN RAISE EXCEPTION 'Cart item not found'; END IF;
  desired := CASE WHEN p_operation='add' THEN coalesce(current_quantity,0)+p_quantity ELSE p_quantity END;
  SELECT available-coalesce(sum(l.quantity),0)::integer INTO available FROM private.gift_cart_lines(uid) l WHERE l.variant_id=p_variant_id AND l.gift_id IS NOT NULL;
  IF desired>99 OR desired>available THEN RAISE EXCEPTION 'Requested quantity exceeds available stock' USING ERRCODE='23514'; END IF;
  INSERT INTO public.cart_items(user_id,variant_id,quantity) VALUES(uid,p_variant_id,desired)
  ON CONFLICT(user_id,variant_id) DO UPDATE SET quantity=excluded.quantity;
END $$;
REVOKE ALL ON FUNCTION private.change_cart(uuid,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION private.change_cart(uuid,integer,text) TO authenticated;


CREATE OR REPLACE FUNCTION private.checkout_impl(p_shipping jsonb, p_shipping_cents integer, p_request_id uuid)
 RETURNS TABLE(order_id uuid, order_number bigint, total_cents bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  uid uuid := auth.uid();
  new_order_id uuid;
  new_order_number bigint;
  subtotal bigint;
  address jsonb;
  item record;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000'; END IF;
  IF p_request_id IS NULL THEN RAISE EXCEPTION 'Checkout request ID is required' USING ERRCODE='22023'; END IF;
  IF coalesce(p_shipping_cents,0)<>0 THEN RAISE EXCEPTION 'Shipping is free; the delivery charge cannot be overridden' USING ERRCODE='22023'; END IF;
  INSERT INTO public.carts(user_id) VALUES(uid) ON CONFLICT DO NOTHING;
  -- The same cart lock is taken by all three cart mutations.
  PERFORM 1 FROM public.carts c WHERE c.user_id=uid FOR UPDATE;
  RETURN QUERY SELECT o.id,o.order_number,o.total_cents FROM public.orders o WHERE o.user_id=uid AND o.request_id=p_request_id;
  IF FOUND THEN RETURN; END IF;

  IF p_shipping IS NULL OR jsonb_typeof(p_shipping)<>'object' THEN RAISE EXCEPTION 'Enter a shipping address'; END IF;
  IF length(btrim(coalesce(p_shipping->>'full_name',''))) NOT BETWEEN 1 AND 150
     OR length(btrim(coalesce(p_shipping->>'line1',''))) NOT BETWEEN 1 AND 300
     OR length(btrim(coalesce(p_shipping->>'city',''))) NOT BETWEEN 1 AND 150
     OR length(btrim(coalesce(p_shipping->>'country',''))) NOT BETWEEN 1 AND 100
     OR length(coalesce(p_shipping->>'postal_code',''))>20 OR length(coalesce(p_shipping->>'phone',''))>30 THEN
    RAISE EXCEPTION 'Enter a valid name, street address, city and country' USING ERRCODE='22023';
  END IF;
  address:=jsonb_build_object('full_name',btrim(p_shipping->>'full_name'),'line1',btrim(p_shipping->>'line1'),
    'city',btrim(p_shipping->>'city'),'country',btrim(p_shipping->>'country'),
    'postal_code',btrim(coalesce(p_shipping->>'postal_code','')),'phone',btrim(coalesce(p_shipping->>'phone','')));
  IF NOT EXISTS(SELECT 1 FROM private.gift_cart_lines(uid)) THEN RAISE EXCEPTION 'Your bag is empty'; END IF;
  -- Lock and validate the combined quantity across regular products and every gift.
  PERFORM p.id FROM public.products p WHERE p.id IN (
    SELECT pv.product_id FROM public.product_variants pv JOIN private.gift_cart_lines(uid) l ON l.variant_id=pv.id
  ) ORDER BY p.id FOR SHARE;
  PERFORM pv.id FROM public.product_variants pv WHERE pv.id IN(SELECT l.variant_id FROM private.gift_cart_lines(uid) l) ORDER BY pv.id FOR UPDATE;
  FOR item IN SELECT pv.id,pv.stock,pv.active,p.status,sum(l.quantity) as quantity FROM private.gift_cart_lines(uid) l
    JOIN public.product_variants pv ON pv.id=l.variant_id JOIN public.products p ON p.id=pv.product_id GROUP BY pv.id,p.status
  LOOP
    IF NOT item.active OR item.status<>'published' THEN RAISE EXCEPTION 'A product in your bag is no longer available'; END IF;
    IF item.stock<item.quantity THEN RAISE EXCEPTION 'Insufficient stock for products in your bag and custom gifts' USING ERRCODE='23514'; END IF;
  END LOOP;
  SELECT sum(p.effective_price_cents::bigint*l.quantity) INTO subtotal FROM private.gift_cart_lines(uid) l
  JOIN public.product_variants pv ON pv.id=l.variant_id JOIN public.products p ON p.id=pv.product_id;
  INSERT INTO public.orders AS o(user_id,request_id,status,payment_status,subtotal_cents,shipping_cents,total_cents,shipping_address)
  VALUES(uid,p_request_id,'pending','unpaid',subtotal,0,subtotal,address)
  RETURNING o.id,o.order_number INTO new_order_id,new_order_number;
  INSERT INTO public.order_items(order_id,variant_id,product_name,color,size,image_path,unit_price_cents,quantity,custom_gift_id,custom_gift_message)
  SELECT new_order_id,pv.id,CASE WHEN l.gift_id IS NULL THEN p.name ELSE 'Custom gift · '||p.name END,pv.color,pv.size,
    (SELECT im.path FROM public.product_images im WHERE im.product_id=p.id ORDER BY (lower(im.color)=lower(pv.color)) DESC NULLS LAST,im.position LIMIT 1),
    p.effective_price_cents,l.quantity,l.gift_id,l.gift_message FROM private.gift_cart_lines(uid) l JOIN public.product_variants pv ON pv.id=l.variant_id JOIN public.products p ON p.id=pv.product_id;
  UPDATE public.product_variants pv SET stock=pv.stock-x.quantity FROM (SELECT l.variant_id,sum(l.quantity)::integer as quantity FROM private.gift_cart_lines(uid) l GROUP BY l.variant_id) x WHERE pv.id=x.variant_id;
  INSERT INTO public.order_status_history(order_id,status) VALUES(new_order_id,'pending');
  DELETE FROM public.cart_items ci WHERE ci.user_id=uid;
  DELETE FROM public.cart_custom_gifts g WHERE g.user_id=uid;
  RETURN QUERY SELECT new_order_id,new_order_number,subtotal;
END $function$;

notify pgrst, 'reload schema';
commit;
