import { useState } from 'react';

const initialItems = [
  {
    id: 'pizza-1',
    name: 'Pizza',
    owner: 'Alex',
    quantity: 25,
    status: 'available',
    requests: []
  },
  {
    id: 'pasta-1',
    name: 'Pasta',
    owner: 'Alex',
    quantity: 100,
    status: 'available',
    requests: []
  },
  {
    id: 'ketchup-1',
    name: 'Ketchup',
    owner: 'Jordan',
    quantity: 100,
    status: 'available',
    requests: []
  },
  {
    id: 'ketchup-2',
    name: 'Ketchup',
    owner: 'Casey',
    quantity: 100,
    status: 'available',
    requests: []
  },
  {
    id: 'juice-1',
    name: 'Orange Juice',
    owner: 'Taylor',
    quantity: 100,
    status: 'available',
    requests: []
  }
];

function App() {
  const [items, setItems] = useState(initialItems);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs((prev) => [
      `${new Date().toLocaleTimeString()}: ${message}`,
      ...prev
    ]);
  };

  // Scenario 1: Prevent double allocation
  const requestPortion = (itemId, roommate, amount) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== itemId) return item;

        const reserved = item.requests
          .filter((r) => r.status === 'approved')
          .reduce((sum, r) => sum + r.amount, 0);

        const available = item.quantity - reserved;

        if (available < amount) {
          addLog(
            `${roommate}'s request for ${amount}% of ${item.name} was rejected (not enough available).`
          );
          return item;
        }

        const request = {
          id: Date.now() + Math.random(),
          roommate,
          amount,
          status: 'approved',
          createdAt: Date.now()
        };

        addLog(
          `${roommate} successfully reserved ${amount}% of ${item.name}.`
        );

        return {
          ...item,
          requests: [...item.requests, request]
        };
      })
    );
  };

  // Consume approved portion
  const consumePortion = (itemId, requestId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== itemId) return item;

        const request = item.requests.find((r) => r.id === requestId);
        if (!request || request.status !== 'approved') return item;

        addLog(
          `${request.roommate} consumed ${request.amount}% of ${item.name}.`
        );

        return {
          ...item,
          quantity: Math.max(0, item.quantity - request.amount),
          requests: item.requests.map((r) =>
            r.id === requestId ? { ...r, status: 'consumed' } : r
          ),
          status:
            item.quantity - request.amount <= 0 ? 'gone' : item.status
        };
      })
    );
  };

  // Scenario 2: Expire stale approvals
  const expireApprovals = (itemId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== itemId) return item;

        let changed = false;

        const updatedRequests = item.requests.map((r) => {
          if (r.status === 'approved') {
            changed = true;
            return { ...r, status: 'expired' };
          }
          return r;
        });

        if (changed) {
          addLog(`Pending approvals for ${item.name} were expired.`);
        }

        return {
          ...item,
          requests: updatedRequests
        };
      })
    );
  };

  // Scenario 4: Reality correction
  const markGone = (itemId) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== itemId) return item;

        addLog(`${item.name} was manually marked as gone.`);

        return {
          ...item,
          quantity: 0,
          status: 'gone',
          requests: item.requests.map((r) =>
            r.status === 'approved' ? { ...r, status: 'cancelled' } : r
          )
        };
      })
    );
  };

  // Optional: Add duplicate item to show unique IDs
  const addDuplicateKetchup = () => {
    const newId = `ketchup-${Date.now()}`;

    setItems((prev) => [
      ...prev,
      {
        id: newId,
        name: 'Ketchup',
        owner: 'New Roommate',
        quantity: 100,
        status: 'available',
        requests: []
      }
    ]);

    addLog(`Added another ketchup bottle with unique ID: ${newId}`);
  };

  return (
    <div className="container">
      <h1>🧊 FridgePolice</h1>
      <p>Four roommates. One fridge. Zero trust.</p>

      <button className="top-button" onClick={addDuplicateKetchup}>
        ➕ Add Duplicate Ketchup
      </button>

      <div className="items-grid">
        {items.map((item) => {
          const approvedRequests = item.requests.filter(
            (r) => r.status === 'approved'
          );

          return (
            <div className="card" key={item.id}>
              <h2>{item.name}</h2>
              <p><strong>ID:</strong> {item.id}</p>
              <p><strong>Owner:</strong> {item.owner}</p>
              <p><strong>Remaining:</strong> {item.quantity}%</p>
              <p><strong>Status:</strong> {item.status}</p>

              <div className="actions">
                {item.id === 'pizza-1' && (
                  <>
                    <button
                      onClick={() =>
                        requestPortion('pizza-1', 'Jordan', 25)
                      }
                    >
                      Jordan Requests Last 25%
                    </button>
                    <button
                      onClick={() =>
                        requestPortion('pizza-1', 'Casey', 25)
                      }
                    >
                      Casey Requests Last 25%
                    </button>
                  </>
                )}

                {item.id === 'pasta-1' && (
                  <>
                    <button
                      onClick={() =>
                        requestPortion('pasta-1', 'Jordan', 50)
                      }
                    >
                      Approve 50% to Jordan
                    </button>
                    <button onClick={() => expireApprovals('pasta-1')}>
                      Expire Pending Approval
                    </button>
                  </>
                )}

                {item.name === 'Ketchup' && (
                  <button
                    onClick={() =>
                      requestPortion(item.id, 'Taylor', 10)
                    }
                  >
                    Use 10%
                  </button>
                )}

                {item.id === 'juice-1' && (
                  <button onClick={() => markGone('juice-1')}>
                    Mark as Gone
                  </button>
                )}
              </div>

              {approvedRequests.map((request) => (
                <div className="request" key={request.id}>
                  <p>
                    {request.roommate} reserved {request.amount}%
                  </p>
                  <button
                    onClick={() =>
                      consumePortion(item.id, request.id)
                    }
                  >
                    Consume
                  </button>
                </div>
              ))}

              {item.requests.length > 0 && (
                <details>
                  <summary>View Request History</summary>
                  <ul>
                    {item.requests.map((r) => (
                      <li key={r.id}>
                        {r.roommate} - {r.amount}% - {r.status}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          );
        })}
      </div>

      <div className="logs">
        <h2>📜 Activity Log</h2>
        {logs.length === 0 ? (
          <p>No activity yet.</p>
        ) : (
          <ul>
            {logs.map((log, index) => (
              <li key={index}>{log}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
