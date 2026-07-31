import { useForm } from 'react-hook-form';
import { useState } from 'react';
import clsx from 'clsx';
import { fileToBase64 } from '../../utils/helpers';
import Input from '../ui/Input';
import Button from '../ui/Button';
import AIPostAssistant from '../ai/AIPostAssistant';

const MAX_LEN = 500;

/**
 * Shared form for Create Post and Edit Post. The parent decides what
 * "save" means by passing separate handlers for draft vs publish.
 */
export function PostForm({
  initialValues = { description: '', image: null, isPublic: true },
  onSaveDraft,
  onPublish,
  submitting = false,
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: initialValues });

  const [imagePreview, setImagePreview] = useState(initialValues.image || null);
  const description = watch('description') || '';
  const isPublic = watch('isPublic');
  const charCount = description.length;

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setImagePreview(base64);
    setValue('image', base64);
  }

  function clearImage() {
    setImagePreview(null);
    setValue('image', null);
  }

  function submitAs(mode) {
    return handleSubmit((data) => {
      const payload = { ...data, image: imagePreview };
      if (mode === 'draft') onSaveDraft?.(payload);
      else onPublish?.(payload);
    });
  }

  const counterColor =
    charCount >= 480 ? 'text-coral' : charCount >= 400 ? 'text-gold' : 'text-ink/40';

  return (
    <form className="space-y-5">
      <AIPostAssistant onUseContent={(text) => setValue('description', text)} />

      <div>
        <Input
          as="textarea"
          rows={5}
          label="Description"
          placeholder="What's on your mind?"
          error={errors.description?.message}
          {...register('description', {
            required: 'Description is required',
            minLength: { value: 10, message: 'Description must be at least 10 characters' },
            maxLength: { value: MAX_LEN, message: `Keep it under ${MAX_LEN} characters` },
          })}
        />
        <p className={clsx('mt-1 text-right text-xs font-mono', counterColor)}>
          {charCount} / {MAX_LEN} characters
        </p>
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark">Image</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="block w-full text-sm text-ink/70 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:text-ink-dark/70"
        />
        {imagePreview && (
          <div className="relative mt-3 inline-block">
            <img src={imagePreview} alt="Preview" className="max-h-64 rounded-xl object-cover" />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white shadow-pop"
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark">Visibility</span>
        <div className="flex gap-3">
          <label
            className={clsx(
              'flex-1 cursor-pointer rounded-xl border px-4 py-2.5 text-center text-sm font-medium transition',
              isPublic
                ? 'border-sage bg-sage-soft text-sage'
                : 'border-ink/15 text-ink/60 dark:border-white/10 dark:text-ink-dark/60'
            )}
          >
            <input type="radio" className="sr-only" checked={isPublic} onChange={() => setValue('isPublic', true)} />
            Public
          </label>
          <label
            className={clsx(
              'flex-1 cursor-pointer rounded-xl border px-4 py-2.5 text-center text-sm font-medium transition',
              !isPublic
                ? 'border-coral bg-coral-soft text-coral'
                : 'border-ink/15 text-ink/60 dark:border-white/10 dark:text-ink-dark/60'
            )}
          >
            <input type="radio" className="sr-only" checked={!isPublic} onChange={() => setValue('isPublic', false)} />
            Private
          </label>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          isLoading={submitting}
          disabled={charCount > MAX_LEN}
          onClick={submitAs('draft')}
        >
          Save as draft
        </Button>
        <Button
          type="button"
          variant="primary"
          isLoading={submitting}
          disabled={charCount > MAX_LEN}
          onClick={submitAs('publish')}
        >
          Publish
        </Button>
      </div>
    </form>
  );
}

export default PostForm;
