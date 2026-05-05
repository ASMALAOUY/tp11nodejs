import React, { useState } from 'react';

function FetchAdvanced() {
  const [postId, setPostId] = useState('');
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [timeoutEnabled, setTimeoutEnabled] = useState(true);
  const [timeoutDuration, setTimeoutDuration] = useState(5000);

  // Requête avec timeout via AbortController
  const fetchPostWithTimeout = async () => {
    if (!postId.trim()) { setError('Veuillez entrer un ID de post'); return; }
    setLoading(true); setError(null); setPost(null);

    const controller = new AbortController();
    const { signal } = controller;
    let timeoutId;

    if (timeoutEnabled) {
      timeoutId = setTimeout(() => controller.abort(), timeoutDuration);
    }

    try {
      const response = await fetch(`http://localhost:3001/posts/${postId}`, { signal });
      if (!response.ok) {
        if (response.status === 404) throw new Error(`Post ${postId} introuvable`);
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      const data = await response.json();
      setPost(data);
    } catch (error) {
      if (error.name === 'AbortError') {
        setError(`Requête annulée après ${timeoutDuration / 1000}s`);
      } else {
        setError(`Erreur: ${error.message}`);
      }
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  // Récupération parallèle : post + auteur + commentaires
  const fetchAuthor = async (authorId) => {
    try {
      const res = await fetch(`http://localhost:3001/users/${authorId}`);
      return res.ok ? await res.json() : { name: 'Auteur inconnu' };
    } catch { return { name: 'Auteur inconnu' }; }
  };

  const fetchComments = async (id) => {
    try {
      const res = await fetch(`http://localhost:3001/comments?postId=${id}`);
      return res.ok ? await res.json() : [];
    } catch { return []; }
  };

  const fetchPostDetails = async () => {
    if (!postId.trim()) { setError('Veuillez entrer un ID de post'); return; }
    setLoading(true); setError(null); setPost(null);
    try {
      const postRes = await fetch(`http://localhost:3001/posts/${postId}`);
      if (!postRes.ok) throw new Error(`Erreur HTTP: ${postRes.status}`);
      const postData = await postRes.json();
      
      // Requêtes parallèles avec Promise.all
      const [author, comments] = await Promise.all([
        fetchAuthor(postData.author),
        fetchComments(postData.id)
      ]);
      setPost({ ...postData, authorDetails: author, comments });
    } catch (error) {
      setError(`Erreur: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fetch-advanced">
      <h2>Fetch avancé — Timeout & Requêtes parallèles</h2>
      <div className="controls">
        <input type="number" value={postId} onChange={e => setPostId(e.target.value)} min="1" />
        <button onClick={fetchPostWithTimeout} disabled={loading}>Fetch avec timeout</button>
        <button onClick={fetchPostDetails} disabled={loading}>Fetch avec détails</button>
      </div>
      {loading && <div>Chargement...</div>}
      {error && <div className="error">{error}</div>}
      {post && (
        <div className="post-details">
          <h3>{post.title}</h3>
          {post.authorDetails && <p>Par: {post.authorDetails.name}</p>}
          <p>{post.content}</p>
          {post.comments?.length > 0 && (
            <div className="comments">
              <h4>Commentaires ({post.comments.length})</h4>
              <ul>{post.comments.map(c => <li key={c.id}>{c.text}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FetchAdvanced;