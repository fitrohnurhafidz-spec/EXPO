import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as Blockly from 'blockly';
import { javascriptGenerator, Order } from 'blockly/javascript';
import * as Id from 'blockly/msg/id';

Blockly.setLocale(Id);

// Di LesGo, blok "cetak" menulis ke layar hasil, bukan alert().
javascriptGenerator.forBlock['text_print'] = (block, gen) => {
  const arg = gen.valueToCode(block, 'TEXT', Order.NONE) || "''";
  return 'console.log(' + arg + ');\n';
};

// Blok bayangan (shadow) memberi nilai awal agar siswa SD tidak mulai dari soket kosong.
const bayang = (type, fields) => ({ shadow: { type, fields } });
const TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    { kind: 'category', name: 'Teks', colour: '#1f5fe0', contents: [
      { kind: 'block', type: 'text_print', inputs: { TEXT: bayang('text', { TEXT: 'abc' }) } },
      { kind: 'block', type: 'text' }, { kind: 'block', type: 'text_join' } ] },
    { kind: 'category', name: 'Angka', colour: '#174cc0', contents: [
      { kind: 'block', type: 'math_number' },
      { kind: 'block', type: 'math_arithmetic', inputs: { A: bayang('math_number', { NUM: 1 }), B: bayang('math_number', { NUM: 1 }) } } ] },
    { kind: 'category', name: 'Perulangan', colour: '#0a2a66', contents: [
      { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: bayang('math_number', { NUM: 3 }) } },
      { kind: 'block', type: 'controls_for', inputs: { FROM: bayang('math_number', { NUM: 1 }), TO: bayang('math_number', { NUM: 5 }), BY: bayang('math_number', { NUM: 1 }) } } ] },
    { kind: 'category', name: 'Logika', colour: '#3b6fd6', contents: [
      { kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'logic_compare' }, { kind: 'block', type: 'logic_boolean' } ] },
    { kind: 'category', name: 'Variabel', colour: '#5a8def', custom: 'VARIABLE' },
  ],
};

/* Editor blok. readOnly dipakai guru untuk melihat susunan blok jawaban siswa. */
const BlocklyEditor = forwardRef(function BlocklyEditor({ state, readOnly = false, tinggi = 340, label = 'Editor blok' }, ref) {
  const box = useRef(null);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = Blockly.inject(box.current, readOnly
      ? { readOnly: true, sounds: false, zoom: { startScale: 0.9 } }
      : { toolbox: TOOLBOX, trashcan: true, sounds: false, grid: { spacing: 24, length: 2, colour: '#d3e2fb', snap: true } });
    if (state) Blockly.serialization.workspaces.load(state, ws.current);
    return () => { ws.current && ws.current.dispose(); ws.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    kode: () => (ws.current ? javascriptGenerator.workspaceToCode(ws.current) : ''),
    state: () => (ws.current ? Blockly.serialization.workspaces.save(ws.current) : null),
    muat: (s) => { if (ws.current) { ws.current.clear(); Blockly.serialization.workspaces.load(s, ws.current); } },
  }));

  return <div ref={box} className="blockly-box" style={{ height: tinggi }} role="group" aria-label={label} />;
});

export default BlocklyEditor;
