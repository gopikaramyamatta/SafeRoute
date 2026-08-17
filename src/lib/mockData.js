// Seed data used by the local mock client (src/api/base44Client.js) the first
// time each entity's storage bucket is read. Shapes match saferoute/entities/*.jsonc.

const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export const seedEntities = {
  EmergencyContact: [
    { id: 'c1', name: 'Aisha Khan', phone: '+91 98765 43210', relationship: 'spouse', is_priority: true, avatar_color: '#f97316', created_date: daysAgo(40) },
    { id: 'c2', name: 'Rahul Mehta', phone: '+91 91234 56780', relationship: 'sibling', is_priority: true, avatar_color: '#3b82f6', created_date: daysAgo(35) },
    { id: 'c3', name: 'Dr. Nair', phone: '+91 90000 11122', relationship: 'doctor', is_priority: false, avatar_color: '#10b981', created_date: daysAgo(20) },
    { id: 'c4', name: 'Priya Sharma', phone: '+91 99887 76655', relationship: 'friend', is_priority: false, avatar_color: '#a855f7', created_date: daysAgo(12) },
  ],
  EmergencyEvent: [
    { id: 'e1', type: 'sos', status: 'resolved', latitude: 19.076, longitude: 72.8777, contacts_notified: 2, notes: 'False alarm, cancelled quickly.', created_date: daysAgo(18) },
    { id: 'e2', type: 'breakdown', status: 'resolved', latitude: 19.033, longitude: 72.8296, contacts_notified: 1, notes: 'Flat tyre near Bandra.', created_date: daysAgo(9) },
  ],
  Notification: [
    { id: 'n1', title: 'Heavy traffic ahead', message: 'Congestion reported on Western Express Highway, expect 15 min delay.', type: 'traffic', is_read: false, priority: 'medium', created_date: daysAgo(0) },
    { id: 'n2', title: 'Safer route available', message: 'A safer alternate route was found for your saved commute.', type: 'route', is_read: false, priority: 'low', created_date: daysAgo(1) },
    { id: 'n3', title: 'Storm warning', message: 'Heavy rain expected on your route this evening.', type: 'weather', is_read: true, priority: 'high', created_date: daysAgo(2) },
    { id: 'n4', title: 'Emergency contact updated', message: 'Rahul Mehta was added as a priority contact.', type: 'safety', is_read: true, priority: 'low', created_date: daysAgo(5) },
  ],
  TripHistory: [
    { id: 't1', source: 'Andheri East', destination: 'Bandra Kurla Complex', distance_km: 8.2, duration_min: 22, fuel_liters: 0.7, safety_score: 92, route_type: 'safest', status: 'completed', created_date: daysAgo(1) },
    { id: 't2', source: 'Powai', destination: 'Colaba', distance_km: 24.5, duration_min: 58, fuel_liters: 2.1, safety_score: 81, route_type: 'fastest', status: 'completed', created_date: daysAgo(3) },
    { id: 't3', source: 'Thane', destination: 'Navi Mumbai', distance_km: 17.9, duration_min: 40, fuel_liters: 1.5, safety_score: 88, route_type: 'shortest', status: 'completed', created_date: daysAgo(6) },
    { id: 't4', source: 'Dadar', destination: 'Worli', distance_km: 6.1, duration_min: 18, fuel_liters: 0.5, safety_score: 95, route_type: 'safest', status: 'completed', created_date: daysAgo(9) },
    { id: 't5', source: 'Juhu', destination: 'Lower Parel', distance_km: 13.4, duration_min: 35, fuel_liters: 1.1, safety_score: 76, route_type: 'fastest', status: 'cancelled', created_date: daysAgo(12) },
  ],
  UserSettings: [],
};

export const weeklyDistanceData = [
  { day: 'Mon', km: 18 },
  { day: 'Tue', km: 24 },
  { day: 'Wed', km: 12 },
  { day: 'Thu', km: 30 },
  { day: 'Fri', km: 22 },
  { day: 'Sat', km: 8 },
  { day: 'Sun', km: 15 },
];

export const safetyScoreTrend = [
  { day: 'Mon', score: 82 },
  { day: 'Tue', score: 85 },
  { day: 'Wed', score: 79 },
  { day: 'Thu', score: 90 },
  { day: 'Fri', score: 88 },
  { day: 'Sat', score: 93 },
  { day: 'Sun', score: 91 },
];

export const trafficHotspots = [
  { id: 'h1', name: 'Western Express Highway', level: 'high', delayMin: 22 },
  { id: 'h2', name: 'Eastern Freeway', level: 'medium', delayMin: 10 },
  { id: 'h3', name: 'Sion-Panvel Highway', level: 'low', delayMin: 3 },
  { id: 'h4', name: 'S.V. Road', level: 'high', delayMin: 18 },
];

export const nearbyServices = [
  { id: 's1', name: 'Apollo Hospital', type: 'hospital', distanceKm: 1.2, lat: 19.081, lng: 72.881 },
  { id: 's2', name: 'HP Petrol Pump', type: 'fuel', distanceKm: 0.6, lat: 19.079, lng: 72.879 },
  { id: 's3', name: 'Mumbai Police Station', type: 'police', distanceKm: 2.0, lat: 19.084, lng: 72.874 },
  { id: 's4', name: 'QuickFix Auto Garage', type: 'mechanic', distanceKm: 1.8, lat: 19.077, lng: 72.883 },
];
