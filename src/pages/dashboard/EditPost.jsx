import { useParams, useNavigate, Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import usePosts from '../../hooks/usePosts';
import PostForm from '../../components/post/PostForm';

export function EditPost() {
  const { postId } = useParams();
  const { currentUser } = useAuth();
  const { getPostById, updatePost } = usePosts();
  const navigate = useNavigate();

  const post = getPostById(postId);

  // A post that doesn't exist, or belongs to someone else, sends you back.
  if (!post || post.authorId !== currentUser.id) {
    return <Navigate to="/dashboard/posts" replace />;
  }

  function handleSaveDraft(data) {
    updatePost(postId, { ...data, isDraft: true });
    navigate('/dashboard/posts');
  }

  function handlePublish(data) {
    updatePost(postId, { ...data, isDraft: false });
    navigate('/');
  }

  return (
    <div>
      <h1 className="mb-1 font-display text-xl font-semibold text-ink dark:text-ink-dark">Edit post</h1>
      <p className="mb-5 text-sm text-ink/50 dark:text-ink-dark/50">Update your post below.</p>

      <PostForm
        initialValues={{
          description: post.description,
          image: post.image,
          isPublic: post.isPublic,
        }}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
      />
    </div>
  );
}

export default EditPost;
