import React, { useState, useEffect } from 'react';
import { getPackages } from '../api/inventory';
import type { TravelPackage } from '../types';
import { Package, ArrowRight, Clock, MapPin, Star, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const Packages: React.FC = () => {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        const response = await getPackages();
        if (response.success) {
          setPackages(response.data || []);
        } else {
          setError(response.message || 'Failed to fetch packages');
        }
      } catch (err) {
        console.error('Failed to fetch packages', err);
        setError('Unable to fetch packages at the moment.');
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const parseHighlights = (jsonStr: string) => {
    try {
      return JSON.parse(jsonStr || '[]');
    } catch (e) {
      console.warn('Failed to parse highlights JSON', jsonStr);
      return [];
    }
  };

  return (
    <div className="packages-page">
      <section style={{ 
        background: 'linear-gradient(rgba(30, 58, 138, 0.7), rgba(30, 58, 138, 0.8)), url("https://images.unsplash.com/photo-1506466010722-395ee2bef877?auto=format&fit=crop&w=1920&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '5rem 0',
        color: 'white',
        textAlign: 'center',
        marginBottom: '3rem'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '1rem' }}>Dream Destinations</h1>
          <p style={{ fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>Explore the best travel packages curated by the Genie just for you.</p>
        </div>
      </section>

      <div className="container">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>Loading packages...</div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--error)' }}>{error}</div>
        ) : packages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>No packages found.</div>
        ) : (
          <div className="grid grid-3">
            {packages.map((pkg) => {
              const highlights = parseHighlights(pkg.highlightsJson);
              return (
                <div key={pkg.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: '220px', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package size={64} color="var(--text-muted)" />
                    <div style={{ 
                      position: 'absolute', top: '15px', left: '15px', padding: '0.4rem 0.8rem', borderRadius: '4px', 
                      backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.4rem' 
                    }}>
                      <Clock size={14} /> {pkg.durationDays} Days
                    </div>
                  </div>
                  
                  <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{pkg.name}</h2>
                      <div style={{ display: 'flex', color: '#fbbf24' }}><Star size={16} fill="#fbbf24" /><Star size={16} fill="#fbbf24" /><Star size={16} fill="#fbbf24" /><Star size={16} fill="#fbbf24" /><Star size={16} /></div>
                    </div>
                    
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.2rem', flex: 1 }}>{pkg.description}</p>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                      {highlights.slice(0, 3).map((highlight: string, index: number) => (
                        <span key={index} style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', backgroundColor: '#eff6ff', borderRadius: '20px', color: 'var(--primary)', border: '1px solid #dbeafe' }}>
                          {highlight}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.2rem' }}>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.1rem' }}>Starting from</p>
                        <p style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--primary)' }}>₹{pkg.price}</p>
                      </div>
                      <Link to={`/book-package/${pkg.id}`} className="btn btn-primary" style={{ padding: '0.6rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        Book Now <ArrowRight size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Packages;
