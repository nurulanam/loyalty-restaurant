import test from 'node:test';import assert from 'node:assert/strict';import {menuMoney} from '../src/menu-money.mjs';
test('display taka for BDT while respecting minor units and other store currencies',()=>{assert.match(menuMoney(12550,'BDT',2,'en-US'),/৳\s*125\.50/);assert.equal(menuMoney(250,'USD',2,'en-US'),'$2.50')});
