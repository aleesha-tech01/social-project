import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import usePosts from '../../hooks/usePosts';
import PostForm from '../../components/post/PostForm';

export function CreatePost() {
  const { currentUser } = useAuth();
  const { createPost } = usePosts();
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');
  const [formKey, setFormKey] = useState(0);

  function handleSaveDraft(data) {
    createPost({ ...data, authorId: currentUser.id, isDraft: true });
    setSuccessMessage('Post saved as draft');
    setFormKey((k) => k + 1); // remounts PostForm to clear it
  }

  function handlePublish(data) {
    createPost({ ...data, authorId: currentUser.id, isDraft: false });
    navigate('/');
  }

  return (
    <div>
      <h1 className="mb-1 font-display text-xl font-semibold text-ink dark:text-ink-dark">
        Create post
      </h1>
      <p className="mb-5 text-sm text-ink/50 dark:text-ink-dark/50">
        Share something with your circle, or save it for later.
      </p>

      {successMessage && (
        <div className="mb-4 rounded-xl bg-sage-soft px-3.5 py-2.5 text-sm text-sage">
          {successMessage}
        </div>
      )}

      <PostForm key={formKey} onSaveDraft={handleSaveDraft} onPublish={handlePublish} />
    </div>
  );
}

export default CreatePost;
