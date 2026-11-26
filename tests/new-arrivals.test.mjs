import test from 'node:test';
import assert from 'node:assert/strict';
import {isNewArrival,newArrivalExpiresAt,getNewArrivals} from '../src/lib/newArrivals.mjs';
const product=(created_at,status='published')=>({created_at,status});
test('arrival expires at exactly two calendar months, retaining time',()=>{
 const p=product('2026-10-22T10:30:00Z');
 assert.equal(newArrivalExpiresAt(p.created_at).toISOString(),'2026-12-22T10:30:00.000Z');
 assert.equal(isNewArrival(p,'2026-10-22T10:30:00Z'),true);
 assert.equal(isNewArrival(p,'2026-12-22T10:29:59Z'),true);
 assert.equal(isNewArrival(p,'2026-12-22T10:30:00Z'),false);
});
test('month ends clamp correctly across years and leap years',()=>{
 assert.equal(newArrivalExpiresAt('2026-12-31T12:00:00Z').toISOString(),'2027-02-28T12:00:00.000Z');
 assert.equal(newArrivalExpiresAt('2023-12-31T12:00:00Z').toISOString(),'2024-02-29T12:00:00.000Z');
 assert.equal(newArrivalExpiresAt('2026-07-31T12:00:00Z').toISOString(),'2026-09-30T12:00:00.000Z');
});
test('invalid, future, draft and archived products are excluded',()=>{
 for(const p of [product(null),product('not-a-date'),product('2027-01-01'),product('2026-10-01','draft'),product('2026-10-01','archived')])assert.equal(isNewArrival(p,'2026-10-22'),false);
});
test('editing does not renew arrivals; results use creation time and newest first',()=>{
 const items=[{...product('2026-08-01'),updated_at:'2026-10-22'},product('2026-10-01'),product('2026-10-21')];
 assert.deepEqual(getNewArrivals(items,'2026-10-22').map(p=>p.created_at),['2026-10-21','2026-10-01']);
 assert.equal(items[0].created_at,'2026-08-01');
});
