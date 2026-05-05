import React, { useState, useEffect } from 'react';
import api from '../../services/axiosInstance';

function AxiosBasic() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newPost, setNewPost] = useState({ title: '', content: '', author: 1 });

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Axios parse automatiquement le JSON — pas de .json() nécessaire
        const response = await api.get('/posts');
        setPosts(response.data);
      } catch (error) {
        // Axios rejette la Promise en cas d'erreur HTTP
        setError(`Erreur: ${error.message}`);
      } finally { setLoading(false); }
    };
    fetchPosts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      // Pas besoin de JSON.stringify ni de définir Content-Type
      const response = await api.post('/posts', newPost);
      setPosts(prev => [...prev, response.data]);
      setNewPost({ title: '', content: '', author: 1 });
    } catch (error) { setError(`Erreur création: ${error.message}`); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce post?')) return;
    setLoading(true);
    try {
      await api.delete(`/posts/${id}`);
      setPosts(prev => prev.filter(p => p.id !== id));
    } catch (error) { setError(`Erreur suppression: ${error.message}`); }
    finally { setLoading(false); }
  };

  if (loading && posts.length === 0) return <div>Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="axios-basic">
      <h2>Gestion des posts (Axios)</h2>
      <form onSubmit={handleSubmit}>
        <input name="title" value={newPost.title}
          onChange={e => setNewPost(p => ({...p, title: e.target.value}))} placeholder="Titre" required />
        <textarea name="content" value={newPost.content}
          onChange={e => setNewPost(p => ({...p, content: e.target.value}))} placeholder="Contenu" required />
        <button type="submit" disabled={loading}>Ajouter</button>
      </form>
      <ul>
        {posts.map(post => (
          <li key={post.id}>
            <h4>{post.title}</h4>
            <p>{post.content}</p>
            <button onClick={() => handleDelete(post.id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AxiosBasic;