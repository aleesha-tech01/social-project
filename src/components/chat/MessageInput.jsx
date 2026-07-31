import { useState, useRef } from 'react';
import { fileToBase64 } from '../../utils/helpers';
import MediaPreview from './MediaPreview';

export function MessageInput({ onSend, initialText = '' }) {
  const [text, setText] = useState(initialText);
  const [file, setFile] = useState(null); // { type: 'image'|'video', dataUrl }
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`; // ~4 lines
  }

  function handleChange(e) {
    setText(e.target.value);
    autoResize(e.target);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function handleFilePick(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    const dataUrl = await fileToBase64(picked);
    setFile({ type: picked.type.startsWith('video') ? 'video' : 'image', dataUrl });
    e.target.value = '';
  }

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed && !file) return;

    if (file) {
      onSend({ type: file.type, content: file.dataUrl });
    }
    if (trimmed) {
      onSend({ type: 'text', content: trimmed });
    }

    setText('');
    setFile(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  const disabled = !text.trim() && !file;

  return (
    <div className="border-t border-ink/10 bg-white p-3 dark:bg-surface-dark dark:border-white/10">
      <MediaPreview file={file} onRemove={() => setFile(null)} />
      <div className="flex items-end gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 rounded-full p-2 text-ink/50 hover:bg-ink/5 dark:text-ink-dark/50 dark:hover:bg-white/5"
          aria-label="Attach file"
        >
          📎
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFilePick}
        />

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Type a message..."
          className="max-h-24 flex-1 resize-none rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 dark:bg-white/5 dark:border-white/10 dark:text-ink-dark"
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={disabled}
          className="shrink-0 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default MessageInput;
