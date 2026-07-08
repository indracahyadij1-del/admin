const defaultState = {
  deposits: [
    { id: 'DEP-1001', user: 'Raka', amount: 250000, bank: 'BCA', account: '1234567890', status: 'pending', time: '10:12' },
    { id: 'DEP-1002', user: 'Dinda', amount: 500000, bank: 'Mandiri', account: '9988776655', status: 'approved', time: '10:20' },
    { id: 'DEP-1003', user: 'Aldo', amount: 150000, bank: 'BRI', account: '1122334455', status: 'pending', time: '10:45' },
  ],
  withdrawals: [
    { id: 'WD-2001', user: 'Nadia', amount: 300000, bank: 'BNI', account: '8877665544', status: 'review' },
    { id: 'WD-2002', user: 'Fajar', amount: 1200000, bank: 'BCA', account: '5544332211', status: 'approved' },
    { id: 'WD-2003', user: 'Sinta', amount: 750000, bank: 'BRI', account: '6677889900', status: 'review' },
  ],
  rooms: [
    { id: 'RM-01', table: 'Table A', game: 'Mobile Legends', players: 6, status: 'open' },
    { id: 'RM-02', table: 'Table B', game: 'PUBG', players: 4, status: 'locked' },
    { id: 'RM-03', table: 'Table C', game: 'Valorant', players: 10, status: 'open' },
  ],
};

const state = globalThis.__rekberAdminState ?? { ...defaultState };
globalThis.__rekberAdminState = state;

function json(data, status = 200) {
  return Response.json(data, { status });
}

export function getAdminState() {
  return state;
}

export function approveItem(collection, id) {
  const item = state[collection].find((entry) => entry.id === id);
  if (!item) return null;
  item.status = 'approved';
  return item;
}

export function listItems(collection) {
  return state[collection];
}

export function createResponse(collection) {
  return json({ ok: true, data: listItems(collection) });
}