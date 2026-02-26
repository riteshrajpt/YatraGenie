import React, { useState, useEffect } from 'react';
import { getMyBookings } from '../api/booking';
import type { Booking } from '../types';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await getMyBookings();
        if (response.success) {
          setBookings(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch bookings', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  if (loading) return <div className="container" style={{ padding: '2rem' }}>Loading your bookings...</div>;

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--primary)' }}>My Bookings</h1>
        <p style={{ color: 'var(--text-muted)' }}>View and manage your travel history.</p>
      </header>

      {bookings.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Calendar size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3>No bookings found</h3>
          <p style={{ color: 'var(--text-muted)' }}>You haven't made any bookings yet.</p>
          <a href="/" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block' }}>Book Your First Trip</a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {bookings.map((booking) => (
            <div key={booking.id} className="card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <div style={{ padding: '1rem', borderRadius: 'var(--radius)', backgroundColor: '#f1f5f9' }}>
                  <Calendar size={24} color="var(--primary)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{booking.entityType === 'Vehicle' ? 'Vehicle Booking' : 'Travel Package'}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={14} /> {new Date(booking.travelDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div style={{ textAlign: 'right', display: 'flex', gap: '3rem', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Amount</p>
                  <p style={{ fontWeight: 'bold' }}>₹{booking.totalAmount}</p>
                </div>
                <div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>Status</p>
                  <div style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', fontWeight: '500', padding: '0.2rem 0.6rem', borderRadius: '4px',
                    backgroundColor: booking.status === 'Confirmed' ? '#dcfce7' : booking.status === 'Cancelled' ? '#fee2e2' : '#fef9c3',
                    color: booking.status === 'Confirmed' ? 'var(--success)' : booking.status === 'Cancelled' ? 'var(--error)' : '#854d0e'
                  }}>
                    {booking.status === 'Confirmed' ? <CheckCircle size={14} /> : booking.status === 'Cancelled' ? <XCircle size={14} /> : <Clock size={14} />}
                    {booking.status}
                  </div>
                </div>
                {booking.status === 'Pending' && (
                  <button className="btn btn-primary" style={{ fontSize: '0.9rem' }}>Pay Now</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
