import { useForm } from 'react-hook-form';
import { useState } from 'react';
import clsx from 'clsx';
import useAuth from '../../hooks/useAuth';
import { fileToBase64 } from '../../utils/helpers';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import AIProfileOptimize from '../../components/ai/AIProfileOptimize';

const BIO_MAX = 150;

export function ProfileSettings() {
  const { currentUser, updateCurrentUser } = useAuth();
  const [avatarPreview, setAvatarPreview] = useState(currentUser.avatar);
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: currentUser.name,
      bio: currentUser.bio || '',
      location: currentUser.location || '',
    },
  });

  const bio = watch('bio') || '';
  const bioColor = bio.length >= 140 ? 'text-coral' : bio.length >= 120 ? 'text-gold' : 'text-ink/40';

  async function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await fileToBase64(file);
    setAvatarPreview(base64);
  }

  function onSubmit(data) {
    setSubmitting(true);
    updateCurrentUser({ ...data, avatar: avatarPreview });
    setSuccessMessage('Profile updated successfully');
    setSubmitting(false);
  }

  return (
    <div>
      <h1 className="mb-1 font-display text-xl font-semibold text-ink dark:text-ink-dark">
        Profile settings
      </h1>
      <p className="mb-5 text-sm text-ink/50 dark:text-ink-dark/50">
        This is what people see when they visit your profile.
      </p>

      {successMessage && (
        <div className="mb-4 rounded-xl bg-sage-soft px-3.5 py-2.5 text-sm text-sage">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="flex items-center gap-4">
          <Avatar src={avatarPreview} name={currentUser.name} size="lg" />
          <label className="cursor-pointer rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-600 hover:bg-brand-100">
            Change photo
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>

        <Input
          label="Full name"
          error={errors.name?.message}
          {...register('name', { required: 'Full name is required' })}
        />

        <div>
          <Input
            as="textarea"
            rows={3}
            label="Bio"
            placeholder="Tell people a bit about yourself"
            error={errors.bio?.message}
            {...register('bio', {
              maxLength: { value: BIO_MAX, message: `Bio must be under ${BIO_MAX} characters` },
            })}
          />
          <p className={clsx('mt-1 text-right text-xs font-mono', bioColor)}>
            {bio.length} / {BIO_MAX} characters
          </p>
          <div className="mt-2">
            <AIProfileOptimize
              name={watch('name')}
              bio={bio}
              location={watch('location')}
              onUseSuggestion={(text) => setValue('bio', text)}
            />
          </div>
        </div>

        <Input label="Location" placeholder="City, Country" {...register('location')} />

        <Button type="submit" isLoading={submitting}>
          Save changes
        </Button>
      </form>
    </div>
  );
}

export default ProfileSettings;
