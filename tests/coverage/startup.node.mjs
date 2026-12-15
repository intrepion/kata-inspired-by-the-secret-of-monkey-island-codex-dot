import test from 'node:test';
import assert from 'node:assert/strict';

test('blocked storage shows a warning but still lets a new voyage begin', async () => {
 const buttons = new Map();
 const root = {
  set innerHTML(value) {
   this.html = value;
   buttons.clear();
   for (const match of value.matchAll(/<button data-id="([^"]+)"/g)) {
    buttons.set(match[1], {
     dataset: {id:match[1]},
     addEventListener(name,handler) {this[name]=handler;},
     focus() {},
    });
   }
  },
  querySelectorAll() {return [...buttons.values()];},
  querySelector() {return null;},
 };
 Object.assign(globalThis, {
  document: {activeElement:null,querySelector:()=>root,addEventListener(){}},
  localStorage: {getItem() {throw Error('fixture storage disabled');}},
 });
 await import('../../src/main.ts');
 assert.match(root.html,/previous save could not be read/);
 assert.equal(buttons.has('resume'),false);
 buttons.get('begin').click();
 assert.match(root.html,/<h1>Lantern Wharf/);
 assert.match(root.html,/Recover one bell/);
 assert.doesNotMatch(root.html,/class="modal/);
 buttons.get('duel').click();
 assert.match(root.html,/Storage unavailable: retorts last for this visit/);
});
