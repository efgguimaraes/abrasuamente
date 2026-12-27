// Nó: Story 1 | medir
const it = $input.first();
let bytes = 0;
try { const b = await this.helpers.getBinaryDataBuffer(0, 'data'); bytes = b.length; } catch (e) { bytes = 0; }
return [{ json: { ...it.json, bytes }, binary: it.binary }];