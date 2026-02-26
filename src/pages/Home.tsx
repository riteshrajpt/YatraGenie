import React, { useState, useEffect } from 'react';
import { getVehicles } from '../api/inventory';
import type { Vehicle } from '../types';
import { Car, Fuel, Settings, UserCheck, ShieldCheck, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const response = await getVehicles();
        if (response.success) {
          setVehicles(response.data || []);
        } else {
          setError(response.message || 'Failed to fetch vehicles');
        }
      } catch (err) {
        console.error('Failed to fetch vehicles', err);
        setError('Unable to connect to YatraGenie servers. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section style={{ 
        background: 'linear-gradient(rgba(30, 58, 138, 0.8), rgba(30, 58, 138, 0.9)), url("https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=80")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '6rem 0',
        color: 'white',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Your Journey, Our Genie</h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2.5rem', maxWidth: '800px', margin: '0 auto 2.5rem' }}>
            Book premium vehicles, self-drive rentals, and curated travel packages across India.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <a href="#vehicles" className="btn btn-primary" style={{ padding: '1rem 2rem', backgroundColor: 'var(--accent)', fontSize: '1.1rem' }}>Explore Vehicles</a>
            <Link to="/packages" className="btn" style={{ padding: '1rem 2rem', border: '2px solid white', color: 'white', fontSize: '1.1rem' }}>View Packages</Link>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section style={{ backgroundColor: 'white', padding: '2rem 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <ShieldCheck color="var(--success)" size={32} />
            <div>
              <p style={{ fontWeight: 'bold' }}>Safe & Secure</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Vehicles & Drivers</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <UserCheck color="var(--primary)" size={32} />
            <div>
              <p style={{ fontWeight: 'bold' }}>24/7 Support</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>We're here whenever you need</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <MapPin color="var(--accent)" size={32} />
            <div>
              <p style={{ fontWeight: 'bold' }}>Wide Network</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Available in 50+ Cities</p>
            </div>
          </div>
        </div>
      </section>

      <div id="vehicles" className="container" style={{ padding: '4rem 0' }}>
        <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>Available Vehicles</h2>
            <p style={{ color: 'var(--text-muted)' }}>Choose from our wide range of cars and bikes</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn" style={{ backgroundColor: '#e2e8f0' }}>All</button>
            <button className="btn" style={{ backgroundColor: 'white', border: '1px solid var(--border)' }}>SUV</button>
            <button className="btn" style={{ backgroundColor: 'white', border: '1px solid var(--border)' }}>Sedan</button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <div className="loading-spinner" style={{ border: '4px solid #f3f3f3', borderTop: '4px solid var(--primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
            <p>Summoning vehicles from the genie...</p>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <p style={{ color: 'var(--error)', marginBottom: '1rem' }}>{error}</p>
            <button onClick={() => window.location.reload()} className="btn btn-primary">Try Again</button>
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <Car size={64} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
            <h3>No vehicles available right now</h3>
            <p style={{ color: 'var(--text-muted)' }}>Check back later or try our travel packages.</p>
          </div>
        ) : (
          <div className="grid grid-3">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="card" style={{ transition: 'transform 0.2s ease' }}>
                <div style={{ position: 'relative', height: '200px', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Car size={80} color="#cbd5e1" />
                  <div style={{ 
                    position: 'absolute', top: '15px', right: '15px', padding: '0.3rem 0.8rem', borderRadius: '20px', 
                    backgroundColor: vehicle.isAvailable ? 'var(--success)' : 'var(--error)', color: 'white', fontSize: '0.75rem', fontWeight: 'bold' 
                  }}>
                    {vehicle.isAvailable ? 'AVAILABLE' : 'BOOKED'}
                  </div>
                </div>
                
                <div style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{vehicle.modelName}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', backgroundColor: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{vehicle.regNo}</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Fuel size={14} /> <span>Petrol</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Settings size={14} /> <span>Manual</span>
                    </div>
                    {vehicle.isSelfDrive && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--success)', fontWeight: '500' }}>
                        <UserCheck size={14} /> <span>Self-Drive</span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                    <div>
                      <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: 'var(--primary)' }}>₹{vehicle.category?.baseRatePerDay || 1500}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}> /day</span>
                    </div>
                    <Link to={`/book-vehicle/${vehicle.id}`} className={`btn ${vehicle.isAvailable ? 'btn-primary' : ''}`} style={{ opacity: vehicle.isAvailable ? 1 : 0.5, pointerEvents: vehicle.isAvailable ? 'auto' : 'none', backgroundColor: vehicle.isAvailable ? 'var(--primary)' : '#cbd5e1' }}>
                      {vehicle.isAvailable ? 'Book Now' : 'Sold Out'}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        }
      `}</style>
    </div>
  );
};

export default Home;
