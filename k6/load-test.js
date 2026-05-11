import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    citizens: {
      executor: 'constant-vus',
      vus: 10,
      duration: '1m',
      exec: 'citizenFlow',
    },

    officers: {
      executor: 'constant-vus',
      vus: 5,
      duration: '1m',
      exec: 'officerFlow',
    },
  },

};

const BASE = 'http://localhost:3001';

export function citizenFlow() {
  const payload = JSON.stringify({
    subject: `Sand Harvesting ${Math.random()}`,
    message: 'Observed illegal activity',
    category: 'ILLEGAL_MINING',
  });

  const res = http.post(`${BASE}/reports`, payload, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const ok = check(res, {
    'report submitted': (r) => r.status === 201,
  });

  if (!ok) {
    console.log(`POST failed: ${res.status}`);
    console.log(res.body);
  }

  sleep(1);
}

export function officerFlow() {
  const res = http.get(`${BASE}/reports`);

  check(res, {
    'loaded reports': (r) => r.status === 200,
  });

  sleep(2);
}


//run ngrok tunnel http:https