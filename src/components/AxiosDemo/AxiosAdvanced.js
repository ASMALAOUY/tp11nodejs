import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import api from '../../services/axiosInstance';

function AxiosAdvanced() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [file, setFile] = useState(null);
  const cancelTokenRef = useRef(null);

  useEffect(() => {
    return () => {
      // Annuler les requêtes lors du démontage du composant
      if (cancelTokenRef.current) cancelTokenRef.current.cancel('Composant démonté');
    };
  }, []);

  // Recherche avec annulation automatique des requêtes précédentes
  const handleSearch = async () => {
    if (!searchTerm.trim()) { setError('Terme de recherche requis'); return; }
    setLoading(true); setError(null);

    // Annuler la requête précédente
    if (cancelTokenRef.current) cancelTokenRef.current.cancel('Nouvelle recherche');
    cancelTokenRef.current = axios.CancelToken.source();

    try {
      const response = await api.get(`/posts?q=${searchTerm}`, {
        cancelToken: cancelTokenRef.current.token
      });
      setSearchResults(response.data);
    } catch (error) {
      if (!axios.isCancel(error)) {
        setError(`Erreur: ${error.message}`);
      }
    } finally { setLoading(false); }
  };

  // Upload avec suivi de progression natif Axios
  const handleFileUpload = async () => {
    if (!file) return;
    setUploadStatus('uploading'); setUploadProgress(0);
    const formData = new FormData();
    formData.append('file', file);
    try {
      await axios.post('https://httpbin.org/post', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        // Suivi de progression natif — impossible avec Fetch!
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percent);
        }
      });
      setUploadStatus('success');
      setTimeout(() => { setUploadStatus(null); setFile(null); }, 3000);
    } catch (error) { setUploadStatus(`Erreur: ${error.message}`); }
  };

  // Requêtes parallèles avec Promise.all
  const fetchMultipleResources = async () => {
    setLoading(true);
    try {
      const [users, posts, comments] = await Promise.all([
        api.get('/users'),
        api.get('/posts'),
        api.get('/comments')
      ]);
      console.log('Utilisateurs:', users.data);
      console.log('Posts:', posts.data);
      console.log('Commentaires:', comments.data);
      setError(' Données récupérées — voir la console');
    } catch (error) { setError(`Erreur: ${error.message}`); }
    finally { setLoading(false); }
  };

  return (
    <div className="axios-advanced">
      <h2>Axios avancé — Annulation, Progression, Parallèle</h2>
      <section>
        <h3>Recherche avec annulation</h3>
        <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
          placeholder="Rechercher des posts..." />
        <button onClick={handleSearch} disabled={loading}>Rechercher</button>
        <button onClick={() => cancelTokenRef.current?.cancel('Annulé')}>Annuler</button>
      </section>
      <section>
        <h3>Upload avec progression</h3>
        <input type="file" onChange={e => setFile(e.target.files[0])} />
        <button onClick={handleFileUpload} disabled={!file}>Téléverser</button>
        {uploadStatus === 'uploading' && <progress value={uploadProgress} max="100" />}
      </section>
      <section>
        <h3>Requêtes parallèles</h3>
        <button onClick={fetchMultipleResources} disabled={loading}>
          Récupérer users + posts + comments
        </button>
      </section>
      {error && <p>{error}</p>}
    </div>
  );
}

export default AxiosAdvanced;
