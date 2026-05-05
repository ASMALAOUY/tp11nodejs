import axios from 'axios';

// Création d'une instance Axios avec configuration par défaut
const api = axios.create({
  baseURL: 'http://localhost:3001',  // URL de base pour toutes les requêtes
  timeout: 10000,                    // Timeout de 10 secondes
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// ─── Intercepteur de REQUÊTES ───────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // Ajout automatique du token d'authentification
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[Axios Request] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[Axios Request Error]', error);
    return Promise.reject(error);
  }
);

// ─── Intercepteur de RÉPONSES ───────────────────────────────────
api.interceptors.response.use(
  (response) => {
    console.log(`[Axios Response] ${response.status} from ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      // Le serveur a répondu avec un code d'erreur
      switch (error.response.status) {
        case 401:
          console.log('Utilisateur non authentifié');
          // localStorage.removeItem('token'); window.location.href = '/login';
          break;
        case 403: console.log('Accès interdit'); break;
        case 404: console.log('Ressource non trouvée'); break;
        default: break;
      }
    } else if (error.request) {
      // Requête envoyée mais aucune réponse reçue
      console.error('[Axios Error] No response received', error.request);
    } else {
      // Erreur de configuration de la requête
      console.error('[Axios Error] Configuration', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;