import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BookingPage from './BookingPage';
import { quoteFixture } from '../test/fixtures';
const endpoints = vi.hoisted(() => ({ quote: vi.fn(), accept: vi.fn(), pay: vi.fn(), catalog: vi.fn(), departure: vi.fn() }));
vi.mock('../api/catalog', () => ({ getCatalogPackage: endpoints.catalog, getDepartureContent: endpoints.departure }));
vi.mock('../api/inventory', () => ({ getPackageById: async () => ({ success: true, data: { id: 1, title: 'Isolated test journey', isAvailable: true, basePrice: 1000, durationDays: 2, maxCapacity: 2 } }), getVehicles: async () => ({ data: [] }), getRoutePrices: async () => ({ data: [] }) }));
vi.mock('../api/settings', () => ({ getBoardingPoints: async () => ({ data: [] }) }));
vi.mock('../api/supabaseCore', () => ({ sbGetAvailability: async () => ({ occupiedSeats: [], isReserved: false, remaining: null }) }));
vi.mock('../api/quotes', () => ({ requestQuote: endpoints.quote, acceptQuote: endpoints.accept }));
vi.mock('../api/payment', () => ({ payForBooking: endpoints.pay }));
vi.mock('react-toastify', () => ({ toast: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), success: vi.fn() } }));
function showBooking(url = '/book/package/1?date=2099-01-07') {
  const store = configureStore({ reducer: { auth: () => ({ user: { email: 'fixture@example.com' } }) } });
  return render(<Provider store={store}><MemoryRouter initialEntries={[url]}><Routes><Route path="/book/:type/:id" element={<BookingPage />} /><Route path="/my-bookings" element={<p>Booking history destination</p>} /></Routes></MemoryRouter></Provider>);
}
async function traveler() { await userEvent.click(await screen.findByRole('button', { name: '1' })); await userEvent.type(screen.getByPlaceholderText('Full name'), 'Test Traveler'); await userEvent.selectOptions(screen.getByLabelText('Gender'), 'Other'); }
describe('booking policy acceptance flow', () => {
  beforeEach(() => { endpoints.quote.mockReset().mockResolvedValue(quoteFixture); endpoints.accept.mockReset().mockResolvedValue({ id: 'new-fixture-booking' }); endpoints.pay.mockReset().mockResolvedValue({ status: 'Partial' }); endpoints.catalog.mockReset().mockResolvedValue({ packageId: 1, version: null, departures: [], bookable: true }); endpoints.departure.mockReset(); });
  it('does not reserve or open payment until the server quote has been reviewed and accepted', async () => {
    showBooking(); await traveler(); await userEvent.click(screen.getByRole('button', { name: 'Review price and policies' }));
    const submit = await screen.findByRole('button', { name: 'Accept, reserve and pay with Razorpay' }); expect(submit).toBeDisabled(); expect(endpoints.accept).not.toHaveBeenCalled(); expect(endpoints.pay).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('checkbox')); expect(submit).toBeEnabled(); await userEvent.click(submit);
    await screen.findByText('Booking history destination'); expect(endpoints.accept).toHaveBeenCalledWith(quoteFixture); expect(endpoints.pay).toHaveBeenCalledWith('new-fixture-booking', 'fixture@example.com');
  });
  it('invalidates customer acceptance if traveler details or selected places change', async () => {
    showBooking(); await traveler(); await userEvent.click(screen.getByRole('button', { name: 'Review price and policies' })); await screen.findByRole('checkbox'); await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: '2' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Accept, reserve and pay with Razorpay' })).not.toBeInTheDocument()); expect(endpoints.accept).not.toHaveBeenCalled(); expect(endpoints.pay).not.toHaveBeenCalled();
  });
  it('sends the exact departure and selected optional service while allowing infant ages', async () => {
    const version = { id: 'isolated-version', content: { title: 'Test departure itinerary', defaultCapacity: 2, requireScheduledDeparture: true, boardingPointIds: [], addOns: [{ id: 9, name: 'Fixture activity', price: 100, basis: 'PerTraveler', active: true }] } };
    endpoints.catalog.mockResolvedValue({ packageId: 1, version, bookable: true, departures: [{ id: 42, startsAt: '2099-01-07T03:00:00Z', endsAt: '2099-01-08T03:00:00Z', bookingClosesAt: '2099-01-06T03:00:00Z', remaining: 2, capacity: 2, pricePerTraveler: 1000, origin: 'Fixture origin', agePrices: [{ minimumAge: 0, maximumAge: 5, label: 'Child fixture', price: 500 }] }] });
    endpoints.departure.mockResolvedValue(version);
    showBooking('/book/package/1?departureId=42'); await traveler();
    await userEvent.clear(screen.getByLabelText('Age')); await userEvent.type(screen.getByLabelText('Age'), '0');
    await userEvent.click(screen.getByRole('checkbox', { name: /Fixture activity/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Review price and policies' }));
    await waitFor(() => expect(endpoints.quote).toHaveBeenCalledWith(expect.objectContaining({ departureId: 42, travelDate: '2099-01-07', addOnIds: [9], travelers: [expect.objectContaining({ age: 0 })] })));
  });
  it('blocks quote submission when mandatory published policies are missing', async () => {
    endpoints.catalog.mockResolvedValue({ packageId: 1, version: null, departures: [], bookable: false, unavailableReason: 'Required policies have not been published.' });
    showBooking(); await screen.findByText('Required policies have not been published.');
    expect(screen.getByRole('button', { name: 'Review price and policies' })).toBeDisabled(); expect(endpoints.quote).not.toHaveBeenCalled();
  });
});
