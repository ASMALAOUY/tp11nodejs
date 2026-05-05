import React, { useState } from 'react';

function FetchUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setPreview(e.target.result);
        reader.readAsDataURL(selectedFile);
      } else { setPreview(null); }
    }
  };

  // Upload avec Fetch (sans suivi de progression natif)
  const uploadWithFetch = async () => {
    if (!file) { setUploadStatus('Sélectionnez un fichier'); return; }
    setUploadStatus('uploading'); setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);

    try {
      // Ne pas définir Content-Type : le navigateur le fait avec la boundary
      const response = await fetch('https://httpbin.org/post', {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);

      // Simulation de progression (Fetch ne supporte pas nativement)
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        setUploadProgress(i);
      }
      setUploadStatus('success');
      setTimeout(() => { setUploadStatus(null); setFile(null); }, 3000);
    } catch (error) {
      setUploadStatus(`Erreur: ${error.message}`);
    }
  };

  // Upload avec XHR pour le suivi de progression réel
  const uploadWithProgress = () => {
    if (!file) return;
    setUploadStatus('uploading'); setUploadProgress(0);
    const formData = new FormData();
    formData.append('file', file);
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable)
        setUploadProgress(Math.round((e.loaded * 100) / e.total));
    });
    xhr.addEventListener('load', () => {
      setUploadStatus(xhr.status < 300 ? 'success' : `Erreur: ${xhr.status}`);
    });
    xhr.open('POST', 'https://httpbin.org/post');
    xhr.send(formData);
  };

  return (
    <div className="fetch-upload">
      <h2>Téléversement de fichiers</h2>
      <input type="file" onChange={handleFileChange} />
      {preview && <img src={preview} alt="Aperçu" style={{maxWidth:'200px'}} />}
      <button onClick={uploadWithFetch} disabled={!file}>Upload Fetch</button>
      <button onClick={uploadWithProgress} disabled={!file}>Upload avec progression</button>
      {uploadStatus === 'uploading' && (
        <div>
          <progress value={uploadProgress} max="100" />
          <span>{uploadProgress}%</span>
        </div>
      )}
    </div>
  );
}

export default FetchUpload;