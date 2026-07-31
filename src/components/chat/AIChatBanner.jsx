export function AIChatBanner({ onDisable }) {
  return (
    <button
      type="button"
      onClick={onDisable}
      className="w-full bg-gold-soft px-4 py-2 text-left text-xs font-medium text-ink hover:bg-gold-soft/80"
    >
      ✨ AI is responding on your behalf — tap to disable
    </button>
  );
}

export default AIChatBanner;
