import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';

export default function CodeEditor({ value, onChange, bahasa, label, tinggi = '300px' }) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      height={tinggi}
      extensions={[
        bahasa === 'python' ? python() : javascript(),
        EditorView.contentAttributes.of({ 'aria-label': label, 'aria-multiline': 'true' }),
      ]}
      basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true, indentOnInput: true }}
      theme="light"
    />
  );
}
