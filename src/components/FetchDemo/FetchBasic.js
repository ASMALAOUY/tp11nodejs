import React, { useState, useEffect } from 'react';

function FetchBasic() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fonction asynchrone pour récupérer les utilisateurs
    async function fetchUsers() {
      try {
        // Envoi de la requête GET
        const response = await fetch('http://localhost:3001/users');
        
        // Vérification du statut de la réponse
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        
        // Parsing du corps de la réponse en JSON
        const data = await response.json();
        
        // Mise à jour de l'état avec les données
        setUsers(data);
        setError(null);
      } catch (error) {
        setError(`Erreur lors de la récupération des utilisateurs: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []); // Tableau de dépendances vide = exécution unique au montage

  if (loading) return <div>Chargement...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="fetch-basic">
      <h2>Liste des utilisateurs (Fetch basique)</h2>
      <ul>
        {users.map(user => (
          <li key={user.id}>
            {user.name} ({user.email}) - {user.role}
          </li>
        ))}
      </ul>
    </div>
  );
}


export default FetchBasic;