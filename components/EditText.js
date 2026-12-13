'use client';
// In the editor you can click this text and type right on the page.
// It saves when you click away or press Enter. On a public page it is just text.
export default function EditText({ as: Tag = 'span', value = '', onSave, editable = false, multiline = false, placeholder = 'Type here', className = '', style, label }) {
  if (!editable || !onSave) return <Tag className={className} style={style}>{value}</Tag>;
  return (
    <Tag
      key={value}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={label || placeholder}
      aria-multiline={multiline || undefined}
      data-ph={placeholder}
      spellCheck
      className={`pf-edit ${className}`}
      style={style}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onDragStart={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter' && (!multiline || !e.shiftKey)) { e.preventDefault(); e.currentTarget.blur(); }
        if (e.key === 'Escape') { e.currentTarget.textContent = value; e.currentTarget.blur(); }
      }}
      // I only paste plain text, so copied styling doesn't come along.
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, multiline ? text : text.replace(/\s*\n\s*/g, ' '));
      }}
      onBlur={(e) => {
        const next = (e.currentTarget.innerText ?? e.currentTarget.textContent ?? '').replace(/ /g, ' ').replace(/\n+$/, '');
        const clean = multiline ? next : next.replace(/\s*\n\s*/g, ' ');
        if (clean !== value) onSave(clean.slice(0, multiline ? 2000 : 200));
      }}
    >
      {value}
    </Tag>
  );
}
