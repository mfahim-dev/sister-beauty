import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/services')
      .then((res) => setServices(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading services...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Our Services</h1>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {services.map((service) => (
          <div key={service._id} style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '8px', width: '250px' }}>
            <h2>{service.name.en}</h2>
            <p>{service.description.en}</p>
            <p><strong>€{service.price}</strong> — {service.durationMinutes} min</p>
          </div>
        ))}
      </div>
    </div>
  );
}