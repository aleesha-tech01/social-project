export function MediaPreview({ file, onRemove }) {
  if (!file) return null;

  return (
    <div className="relative mb-2 inline-block">
      {file.type === 'image' ? (
        <img src={file.dataUrl} alt="Preview" className="h-20 w-20 rounded-xl object-cover" />
      ) : (
        <video src={file.dataUrl} className="h-20 w-20 rounded-xl object-cover" />
      )}
      <button
        type="button"
        onClick={onRemove}
        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs text-white shadow-pop"
        aria-label="Remove attachment"
      >
        ✕
      </button>
    </div>
  );
}

export default MediaPreview;
