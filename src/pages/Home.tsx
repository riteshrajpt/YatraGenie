import React, { useState, useEffect } from 'react';
import { getVehicles } from '../api/inventory';
import type { Vehicle } from '../types';
import { Car, Fuel, Settings, UserCheck, ShieldCheck, MapPin, Users, Briefcase } from 'lucide-react';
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
        <div style={{ 
          backgroundColor: 'white', 
          padding: '2rem', 
          borderRadius: 'var(--radius)', 
          boxShadow: 'var(--shadow)',
          marginTop: '-4rem',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '4rem'
        }}>
          <div style={{ flex: 2, minWidth: '250px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>SEARCH VEHICLE</label>
            <input 
              type="text" 
              placeholder="Search by model or brand..." 
              style={{ width: '100%', padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '4px' }}
            />
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>CATEGORY</label>
            <select style={{ width: '100%', padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '4px' }}>
              <option>All Categories</option>
              <option>SUV</option>
              <option>Sedan</option>
              <option>Luxury</option>
            </select>
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>SORT BY</label>
            <select style={{ width: '100%', padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '4px' }}>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Availability</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '0.8rem 2rem' }}>Find Now</button>
        </div>

        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>Available Vehicles</h2>
          <p style={{ color: 'var(--text-muted)' }}>Choose from our premium fleet for your next trip.</p>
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
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Users size={14} /> <span>5 Seats</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Briefcase size={14} /> <span>2 Bags</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Fuel size={14} /> <span>Petrol</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Settings size={14} /> <span>Manual</span>
                    </div>
                  </div>

                  {vehicle.isSelfDrive && (
                    <div style={{ 
                      backgroundColor: '#f0fdf4', color: '#166534', fontSize: '0.75rem', fontWeight: 'bold', 
                      padding: '0.3rem 0.6rem', borderRadius: '4px', marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem'
                    }}>
                      <UserCheck size={14} /> SELF-DRIVE AVAILABLE
                    </div>
                  )}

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

      {/* Why Choose Us Section */}
      <section style={{ backgroundColor: '#f1f5f9', padding: '5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '1rem' }}>Why Choose YatraGenie?</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>We combine cutting-edge technology with reliable ground services to give you the ultimate travel experience.</p>
          </div>
          
          <div className="grid grid-3">
            {[
              { title: 'Easy Booking', desc: 'Book your vehicle or package in less than 2 minutes with our streamlined process.', icon: <Car size={40} color="var(--primary)" /> },
              { title: 'Best Prices', desc: 'No hidden charges. We offer the most competitive rates in the market with transparent pricing.', icon: <ShieldCheck size={40} color="var(--primary)" /> },
              { title: 'Verified Fleet', desc: 'Every vehicle in our network undergoes a rigorous 50-point safety and quality check.', icon: <Settings size={40} color="var(--primary)" /> }
            ].map((item, idx) => (
              <div key={idx} style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'white', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>{item.icon}</div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
