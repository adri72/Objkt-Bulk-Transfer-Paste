// ==UserScript==
// @name         Objkt Bulk Transfer Paste
// @namespace    adriano.local
// @version      1.1.1
// @license      MIT
// @author       Adriano C
// @updateURL    https://github.com/adri72/Objkt-Bulk-Transfer-Paste/raw/refs/heads/main/Objkt-Bulk-Transfer-Paste.user.js
// @downloadURL  https://github.com/adri72/Objkt-Bulk-Transfer-Paste/raw/refs/heads/main/Objkt-Bulk-Transfer-Paste.user.js
// @description  Paste multiple Tezos addresses into the first empty recipient field. Review and transfer manually.
// @match        https://objkt.com/*
// @noframes
// @grant        none
// @run-at       document-start
// ==/UserScript==
(() => {
  'use strict';
  const selector = 'input[placeholder*="address" i][placeholder*="Tezos" i]';
  const visible = el => el.getClientRects().length > 0;
  const rows = root => [...root.querySelectorAll(selector)].filter(visible);
  const fail = message => { throw Error(message); };
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let busy = false;
  async function check(address) {
    const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    if (!/^(tz[1-4]|KT1).{33}$/.test(address)) return false;
    let n = 0n;
    for (const char of address) {
      const digit = alphabet.indexOf(char);
      if (digit < 0) return false;
      n = n * 58n + BigInt(digit);
    }
    const bytes = new Uint8Array(27);
    for (let i = 26; i >= 0; --i, n >>= 8n) bytes[i] = Number(n & 255n);
    const hash = data => crypto.subtle.digest('SHA-256', data);
    const checksum = new Uint8Array(await hash(await hash(bytes.slice(0,23))));
    return !n && bytes.slice(23).every((b,i) => b === checksum[i]);
  }
  function button(root, pattern) {
    const matches = [...root.querySelectorAll('button,[role="button"]')]
      .filter(b => visible(b) && pattern.test(b.innerText.trim()));
    return matches.length === 1 ? matches[0] : null;
  }
  document.addEventListener('paste', async event => {
    const first = event.target;
    if (!event.isTrusted || !first.matches?.(selector)) return;
    const list = event.clipboardData.getData('text/plain').trim().split(/[\s,;]+/);
    if (list.length < 2) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    let started = false;
    try {
      let root = first.parentElement;
      while (root && root !== document.body && !button(root,/^Transfer tokens$/i)) root = root.parentElement;
      if (!root || root === document.body || rows(root).length !== 1 || first.value)
        fail('Open a fresh single-token transfer with one empty recipient.');
      const owned = root.innerText.match(/\bOwned\s*([\d,]+)/i);
      if (!owned || !/\bTokens:\s*1\b/i.test(root.innerText))
        fail('Could not verify a single token and owned balance.');
      if (list.length > Number(owned[1].replaceAll(',',''))) fail('More addresses than owned editions.');
      for (const [i,address] of list.entries()) {
        if (list.indexOf(address) !== i) fail('Duplicate address at entry ' + (i+1));
        if (!await check(address)) fail('Invalid address at entry ' + (i+1) + '. Use raw tz1–tz4 or KT1 addresses only.');
      }
      const add = () => button(root,/^\+?\s*Add recipient$/i);
      function verify(count) {
        const fields = rows(root);
        if (!root.isConnected || fields.length !== count ||
            fields.some((f,i) => f.value !== list[i])) fail('Unexpected recipient rows.');
        return fields;
      }
      async function until(test) {
        for (let k=0;k<80;k++) {
          if (!root.isConnected) fail('Dialog closed.');
          if (test()) return;
          await wait(100);
        }
        fail('Timed out waiting for Objkt.');
      }
      for (let i=0;i<list.length;i++) {
        if (i) {
          await until(() => {
            const b = add();
            return b && !b.matches(':disabled,[aria-disabled="true"]');
          });
          verify(i);
          const b = add();
          if (!b || (b.form && b.type === 'submit')) fail('Cannot safely add a row.');
          b.click();
          await until(() => rows(root).length === i+1);
        }
        const fields = rows(root);
        const field = fields[i];
        if (fields.length !== i+1 || field.value || field.disabled || field.readOnly ||
            fields.slice(0,i).some((f,j) => f.value !== list[j])) fail('Expected an empty new row.');
        await wait(500);
        let amountField = null;
        let row = field.parentElement;
        while (row && row !== root) {
          const candidates = [...row.querySelectorAll('input')].filter(f =>
            f !== field && visible(f) && !f.matches(selector) &&
            (f.type === 'number' || f.inputMode === 'numeric' ||
             f.inputMode === 'decimal' || /^[01]$/.test(f.value))
          );
          if (rows(row).length > 1) break;
          if (candidates.length === 1) {
            amountField = candidates[0];
            break;
          }
          row = row.parentElement;
        }
        if (!amountField) fail('Cannot locate amount field for row ' + (i+1));
        if (amountField.value !== '1') {
          if (amountField.value !== '0' && amountField.value !== '')
            fail('Unexpected existing amount for row ' + (i+1));
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
          amountField.focus();
          setter.call(amountField,'1');
          for (const type of ['input','change']) amountField.dispatchEvent(new Event(type,{bubbles:true}));
          amountField.blur();
          await wait(400);
        }
        if (amountField.value !== '1' || !amountField.isConnected || !field.isConnected)
          fail('Cannot set amount to 1 for row ' + (i+1));
        started = true;
        field.focus();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,list[i]);
        for (const type of ['input','change']) field.dispatchEvent(new Event(type,{bubbles:true}));
        field.blur();
        await wait(400);
        verify(i+1);
      }
      alert('Filled ' + list.length + ' addresses. Check every recipient, amount and batch total before transferring manually.');
    } catch (error) {
      alert('Bulk paste stopped: ' + error.message + (started ? '\nPartial draft may remain. Close and reopen the dialog before retrying.' : ''));
    } finally { busy = false; }
  }, true);
})();
