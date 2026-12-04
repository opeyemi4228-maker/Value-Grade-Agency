import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currencyTotals, formatCurrencyTotals } from '../lib/currency-totals.js';
test('mixed currency approval totals stay separate',()=>{
 const rows=[{amount:100,currency:'USD'},{amount:75,currency:'EUR'},{amount:25,currency:'USD'}];
 assert.deepEqual(currencyTotals(rows),[{currency:'EUR',amount:75},{currency:'USD',amount:125}]);
 const display=formatCurrencyTotals(rows);
 assert.match(display,/EUR\s+75\.00/);assert.match(display,/USD\s+125\.00/);
 assert.doesNotMatch(display,/200\.00/);
});
test('selected approvals total exact cents in their own currency',()=>{
 assert.deepEqual(currencyTotals([{amount:0.1,currency:'USD'},{amount:0.2,currency:'USD'}]),[{currency:'USD',amount:0.3}]);
 assert.deepEqual(currencyTotals([]),[]);
 assert.throws(()=>currencyTotals([{amount:NaN,currency:'USD'}]));
});
